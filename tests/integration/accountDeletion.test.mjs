import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'

const { route, auth, getMock, sendMock } = vi.hoisted(() => ({
  route: { path: '/ro/delete-account.html' },
  auth: { user: null },
  getMock: vi.fn(),
  sendMock: vi.fn()
}))

vi.mock('vitepress', () => ({
  useRoute: () => route,
  useRouter: () => ({ go: vi.fn() })
}))

vi.mock('../../.vitepress/theme/cloudProgressSync.mjs', () => ({
  getAuthenticatedUser: () => auth.user
}))

vi.mock('../../.vitepress/theme/accountDeletionClient.mjs', () => ({
  DELETION_EMAIL: 'george@qualiadept.eu',
  deletionMailto: (lang) => `mailto:george@qualiadept.eu?subject=${lang}`,
  localRequest: () => ({ requested_at: '2026-12-23T12:00:00Z', due_at: '2027-01-22T12:00:00Z', status: 'pending' }),
  getAccountDeletionRequest: getMock,
  sendAccountDeletionRequest: sendMock
}))

import AccountDeletion from '../../.vitepress/theme/components/AccountDeletion.vue'
import AccountScreenMenu from '../../.vitepress/theme/components/AccountScreenMenu.vue'

const REQUEST = { requested_at: '2026-12-23T12:00:00Z', due_at: '2027-01-22T12:00:00Z', status: 'pending', lang: 'ro' }
const STUDENT = { id: 'kp_123', email: 'ana@exemplu.ro', name: 'Ana' }

// Google Play sprint item 2 (23 Dec 2026): account deletion from the account itself
describe('AccountDeletion (delete-account page)', () => {
  beforeEach(() => {
    route.path = '/ro/delete-account.html'
    auth.user = null
    getMock.mockReset()
    sendMock.mockReset()
    getMock.mockResolvedValue({ request: null })
  })

  afterEach(() => {
    delete window.__qualiadeptKindeLogin
  })

  it('guests get the sign-in button and the e-mail way, and no send button', async () => {
    window.__qualiadeptKindeLogin = vi.fn()
    const wrapper = mount(AccountDeletion)
    await flushPromises()
    expect(wrapper.find('.qa-del-login').text()).toBe('Autentificare')
    expect(wrapper.find('a[href="mailto:george@qualiadept.eu?subject=ro"]').exists()).toBe(true)
    expect(wrapper.find('.qa-del-send').exists()).toBe(false)
    expect(getMock).not.toHaveBeenCalled()
    await wrapper.find('.qa-del-login').trigger('click')
    expect(window.__qualiadeptKindeLogin).toHaveBeenCalledTimes(1)
  })

  it('signed-in: send stays disabled until the confirmation is ticked, then shows both dates', async () => {
    auth.user = STUDENT
    sendMock.mockResolvedValue({ request: REQUEST })
    const wrapper = mount(AccountDeletion)
    await flushPromises()
    const send = wrapper.find('.qa-del-send')
    expect(send.attributes('disabled')).toBeDefined()
    expect(wrapper.find('.qa-del-email').text()).toBe('ana@exemplu.ro')
    expect(wrapper.find('a[href="/ro/auth"]').text()).toBe('Deconectare')

    await send.trigger('click')
    expect(sendMock).not.toHaveBeenCalled()

    await wrapper.find('.qa-del-confirm').setValue(true)
    expect(wrapper.find('.qa-del-send').attributes('disabled')).toBeUndefined()
    await wrapper.find('.qa-del-send').trigger('click')
    await flushPromises()
    expect(sendMock).toHaveBeenCalledWith({ lang: 'ro' })
    const done = wrapper.find('.qa-del-done').text()
    expect(done).toContain('23 decembrie 2026')
    expect(done).toContain('22 ianuarie 2027')
    expect(done).toContain('ana@exemplu.ro')
  })

  it('shows the open request on load instead of the form', async () => {
    auth.user = STUDENT
    getMock.mockResolvedValue({ request: REQUEST })
    const wrapper = mount(AccountDeletion)
    await flushPromises()
    expect(wrapper.find('.qa-del-done').exists()).toBe(true)
    expect(wrapper.find('.qa-del-send').exists()).toBe(false)
  })

  it('keeps the form when the server cannot be read, and shows the e-mail way when sending fails', async () => {
    auth.user = STUDENT
    getMock.mockRejectedValue(new Error('HTTP_404'))
    sendMock.mockRejectedValue(new Error('HTTP_500'))
    const wrapper = mount(AccountDeletion)
    await flushPromises()
    await wrapper.find('.qa-del-confirm').setValue(true)
    await wrapper.find('.qa-del-send').trigger('click')
    await flushPromises()
    const alert = wrapper.find('[role="alert"]')
    expect(alert.text()).toContain('Nu am putut trimite cererea')
    expect(alert.find('a').attributes('href')).toBe('mailto:george@qualiadept.eu?subject=ro')
    expect(wrapper.find('.qa-del-done').exists()).toBe(false)
  })

  it('uses its own dates when the server confirms without them', async () => {
    auth.user = { id: 'kp_9', email: null, name: null }
    sendMock.mockResolvedValue({})
    const wrapper = mount(AccountDeletion)
    await flushPromises()
    expect(wrapper.find('.qa-del-email').text()).toBe('Student')
    await wrapper.find('.qa-del-confirm').setValue(true)
    await wrapper.find('.qa-del-send').trigger('click')
    await flushPromises()
    expect(wrapper.find('.qa-del-done').text()).toContain('22 ianuarie 2027')
    expect(wrapper.find('.qa-del-done').text()).toContain('pe email')
  })

  it('English page: English text, lang en in the request', async () => {
    route.path = '/en/delete-account.html'
    auth.user = STUDENT
    sendMock.mockResolvedValue({ request: { ...REQUEST, lang: 'en' } })
    const wrapper = mount(AccountDeletion)
    await flushPromises()
    expect(wrapper.find('.qa-del-h').text()).toBe('How to request deletion')
    expect(wrapper.find('.qa-del-send').text()).toBe('Send deletion request')
    await wrapper.find('.qa-del-confirm').setValue(true)
    await wrapper.find('.qa-del-send').trigger('click')
    await flushPromises()
    expect(sendMock).toHaveBeenCalledWith({ lang: 'en' })
    expect(wrapper.find('.qa-del-done').text()).toContain('23 December 2026')
  })

  it('a guest page turns into the form once Kinde reports the sign-in', async () => {
    const wrapper = mount(AccountDeletion)
    await flushPromises()
    expect(wrapper.find('.qa-del-login').exists()).toBe(true)
    auth.user = STUDENT
    window.dispatchEvent(new CustomEvent('qualiadept-sync-status'))
    await flushPromises()
    expect(wrapper.find('.qa-del-send').exists()).toBe(true)
    wrapper.unmount()
  })
})

describe('AccountScreenMenu (mobile and app menu)', () => {
  beforeEach(() => {
    route.path = '/ro/'
    auth.user = null
  })

  it('shows nothing to guests', async () => {
    const wrapper = mount(AccountScreenMenu)
    await flushPromises()
    expect(wrapper.find('[data-testid="account-screen-menu"]').exists()).toBe(false)
  })

  it('shows the account links to a signed-in user, in the page language', async () => {
    auth.user = STUDENT
    const wrapper = mount(AccountScreenMenu)
    await flushPromises()
    expect(wrapper.find('.qa-account-screen-h').text()).toBe('Contul tău')
    expect(wrapper.find('.qa-account-screen-email').text()).toBe('ana@exemplu.ro')
    const links = wrapper.findAll('a').map((a) => [a.attributes('href'), a.text()])
    expect(links).toEqual([
      ['/ro/certificates.html', 'Certificatele mele'],
      ['/ro/delete-account.html', 'Ștergerea contului'],
      ['/ro/auth', 'Deconectare']
    ])
    wrapper.unmount()

    route.path = '/en/sessions/python-for-testing/syllabus'
    const en = mount(AccountScreenMenu)
    await flushPromises()
    expect(en.find('a[href="/en/delete-account.html"]').text()).toBe('Delete account')
  })
})
