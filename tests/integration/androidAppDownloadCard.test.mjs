import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import AndroidAppDownloadCard from '../../.vitepress/theme/components/AndroidAppDownloadCard.vue'

describe('Layer 2 — AndroidAppDownloadCard Component Integration', () => {
  beforeEach(() => {
    delete window.Capacitor
  })

  it('fetches and displays live apk-info.json metadata on web', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        version: '1.0.0',
        buildNumber: 12,
        sizeMB: '18.42',
        builtAt: '2026-12-06T08:00:00.000Z',
        downloadUrl: '/downloads/app/qualiadept-lms-latest.apk'
      })
    })

    const wrapper = mount(AndroidAppDownloadCard, { props: { lang: 'ro' } })
    await flushPromises()

    expect(wrapper.find('[data-testid="android-apk-card"]').exists()).toBe(true)
    expect(wrapper.text()).toContain('v1.0.0 (build #12)')
    expect(wrapper.text()).toContain('18.42 MB')
    expect(wrapper.find('[data-testid="android-apk-download-btn"]').attributes('href')).toBe(
      '/downloads/app/qualiadept-lms-latest.apk'
    )
  })

  it('hides itself automatically when running inside Capacitor native Android app', async () => {
    window.Capacitor = { isNativePlatform: () => true }
    globalThis.fetch = vi.fn()

    const wrapper = mount(AndroidAppDownloadCard, { props: { lang: 'en' } })
    await flushPromises()

    expect(wrapper.find('[data-testid="android-apk-card"]').exists()).toBe(false)
    expect(globalThis.fetch).not.toHaveBeenCalled()
  })
})
