import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'

const { route } = vi.hoisted(() => ({ route: { path: '/ro/' } }))

vi.mock('vitepress', () => ({
  useRoute: () => route
}))

import MobileSignupLink from '../../.vitepress/theme/components/MobileSignupLink.vue'

describe('Layer 2 — MobileSignupLink (P1-4 mobile header sign-up)', () => {
  it('shows "Cont gratuit" on Romanian pages and starts sign-up with src=header_mobile', () => {
    route.path = '/ro/sessions/linux-for-testing/syllabus.html'
    const wrapper = mount(MobileSignupLink)
    expect(wrapper.text()).toBe('Cont gratuit')
    expect(wrapper.attributes('href')).toBe('/ro/auth.html?mode=register&src=header_mobile')
  })

  it('shows "Sign up" on English pages and keeps the English sign-up link', () => {
    route.path = '/en/'
    const wrapper = mount(MobileSignupLink)
    expect(wrapper.text()).toBe('Sign up')
    expect(wrapper.attributes('href')).toBe('/en/auth.html?mode=register&src=header_mobile')
  })
})
