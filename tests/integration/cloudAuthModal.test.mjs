import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'

const { route, routerGo } = vi.hoisted(() => ({ route: { path: '/ro/' }, routerGo: vi.fn() }))

vi.mock('vitepress', () => ({
  useRoute: () => route,
  useRouter: () => ({ go: routerGo })
}))

import CloudAuthModal from '../../.vitepress/theme/components/CloudAuthModal.vue'

async function openModal(source) {
  const wrapper = mount(CloudAuthModal, { attachTo: document.body, global: { stubs: { teleport: true } } })
  window.dispatchEvent(new CustomEvent('qualiadept-open-auth-modal', { detail: { source } }))
  await nextTick()
  return wrapper
}

describe('Layer 2 — CloudAuthModal (P1-5 certificate-led account pitch)', () => {
  it('Romanian modal leads with the verifiable certificate and keeps the button source', async () => {
    route.path = '/ro/sessions/linux-for-testing/session-1.html'
    routerGo.mockClear()
    const wrapper = await openModal('lesson_header')

    expect(wrapper.find('.qam-title').text()).toContain('certificat')
    expect(wrapper.find('.qam-sub').text()).toContain('LinkedIn')

    await wrapper.find('.qam-btn-primary').trigger('click')
    expect(routerGo).toHaveBeenCalledWith('/ro/auth?mode=register&src=lesson_header')
    wrapper.unmount()
  })

  it('English modal mentions the certificate and LinkedIn', async () => {
    route.path = '/en/'
    const wrapper = await openModal('home_hero')

    expect(wrapper.find('.qam-title').text()).toContain('certificate')
    expect(wrapper.find('.qam-sub').text()).toContain('LinkedIn')
    wrapper.unmount()
  })
})
