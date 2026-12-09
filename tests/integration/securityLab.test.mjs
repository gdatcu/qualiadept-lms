import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'

vi.mock('vitepress', () => ({
  useRoute: () => ({ path: '/en/sessions/security-testing-owasp/session-4' })
}))

import SecurityLab from '../../.vitepress/theme/components/SecurityLab.vue'

describe('Layer 2 — SecurityLab Component Integration', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('completes the S4 BOLA lab end-to-end across Vulnerable and Secure modes', async () => {
    const wrapper = mount(SecurityLab, {
      props: { id: 'sec-lab-s4-bola' }
    })

    expect(wrapper.find('.sl-title').text()).toContain('BOLA')
    expect(wrapper.find('.sl-solved-pill').exists()).toBe(false)

    // Change path to Bob's Org Beta report 2088101 while logged in as Alice (default)
    await wrapper.find('.sl-path-input').setValue('/api/v1/reports/2088101')
    await wrapper.find('.sl-send-btn').trigger('click')

    expect(wrapper.find('.sl-response-pre').text()).toContain('BETA-SECRET-FLAG')
    expect(wrapper.find('.sl-solved-pill').exists()).toBe(false)

    // Switch to Secure mode (:3001) and re-send
    const secureBtn = wrapper.findAll('.sl-seg-btn')[1]
    await secureBtn.trigger('click')
    await wrapper.find('.sl-send-btn').trigger('click')

    expect(wrapper.find('.sl-status-pill').text()).toContain('403')
    expect(wrapper.find('.sl-solved-pill').exists()).toBe(true)
    expect(localStorage.getItem('qa_py_status_sec-lab-s4-bola')).toContain('"passed":true')
  })

  it('supports curl console execution and port-based Secure mode auto-switching', async () => {
    const wrapper = mount(SecurityLab, {
      props: { id: 'sec-lab-s1-recon' }
    })

    // Step 1: Send default GET /__lab/info in Vulnerable mode
    await wrapper.find('.sl-send-btn').trigger('click')
    expect(wrapper.find('.sl-response-pre').text()).toContain('debugEndpoints')

    // Step 2: Switch to curl tab and run against port 3001 (Secure)
    const curlTab = wrapper.findAll('.sl-tab')[1]
    await curlTab.trigger('click')
    await wrapper.find('.sl-curl-area').setValue('curl -s "http://localhost:3001/__lab/info"')
    await wrapper.find('.sl-send-btn').trigger('click')

    expect(wrapper.find('.sl-solved-pill').exists()).toBe(true)
  })

  it('renders strictly isolated sandbox="" iframe preview for S6 output encoding lab', async () => {
    const wrapper = mount(SecurityLab, {
      props: { id: 'sec-lab-s6-xss-encoding' }
    })

    // Send raw HTML comment in Vulnerable mode
    await wrapper.find('.sl-send-btn').trigger('click')
    expect(wrapper.find('.sl-response-pre').text()).toContain('<b>Audit Marker</b>')

    // Open Sandboxed Preview tab and verify strict sandbox="" attribute
    const previewTab = wrapper.findAll('.sl-res-tabs .sl-tab')[3]
    await previewTab.trigger('click')
    const iframe = wrapper.find('iframe.sl-sandbox-frame')
    expect(iframe.exists()).toBe(true)
    expect(iframe.attributes('sandbox')).toBe('')

    // Switch to Secure mode and verify HTML entity encoding completes the lab
    await wrapper.findAll('.sl-seg-btn')[1].trigger('click')
    await wrapper.find('.sl-send-btn').trigger('click')
    expect(wrapper.find('.sl-solved-pill').exists()).toBe(true)
  })
})
