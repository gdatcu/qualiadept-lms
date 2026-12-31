import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'

const { route, auth, link, getMock, sendMock, cancelMock, peekMock, cancelLinkMock } = vi.hoisted(() => ({
  route: { path: '/ro/delete-account.html' },
  auth: { user: null },
  link: { token: null },
  getMock: vi.fn(),
  sendMock: vi.fn(),
  cancelMock: vi.fn(),
  peekMock: vi.fn(),
  cancelLinkMock: vi.fn()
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
  localRequest: () => ({ requested_at: '2026-12-24T11:00:00Z', due_at: '2026-12-31T11:00:00Z', status: 'pending', held: false, confirmation_sent: false }),
  readCancelToken: () => link.token,
  getAccountDeletionRequest: getMock,
  sendAccountDeletionRequest: sendMock,
  cancelAccountDeletionRequest: cancelMock,
  peekDeletionByToken: peekMock,
  cancelDeletionByToken: cancelLinkMock
}))

import AccountDeletion from '../../.vitepress/theme/components/AccountDeletion.vue'
import AccountScreenMenu from '../../.vitepress/theme/components/AccountScreenMenu.vue'

// 24 Dec 2026 13:00 in Bucharest; due at the start of 31 Dec there (30 Dec 22:00 UTC)
const REQUEST = { requested_at: '2026-12-24T11:00:00Z', due_at: '2026-12-30T22:00:00Z', status: 'pending', lang: 'ro', held: false, confirmation_sent: true }
const HELD = { ...REQUEST, held: true, due_at: '2027-01-23T11:00:00Z' }
const STUDENT = { id: 'kp_123', email: 'ana@exemplu.ro', name: 'Ana' }
const TOKEN = 'A'.repeat(43)

function httpError(message, status) {
  const err = new Error(message)
  err.status = status
  return err
}

// Google Play sprint item 2 (23 Dec 2026) + automatic deletion with self-service undo (24 Dec 2026)
describe('AccountDeletion (delete-account page)', () => {
  beforeEach(() => {
    route.path = '/ro/delete-account.html'
    auth.user = null
    link.token = null
    for (const m of [getMock, sendMock, cancelMock, peekMock, cancelLinkMock]) m.mockReset()
    getMock.mockResolvedValue({ request: null })
  })

  afterEach(() => {
    delete window.__qualiadeptKindeLogin
  })

  it('guests get the sign-in button, the e-mail way and the 7-day text, and no send button', async () => {
    window.__qualiadeptKindeLogin = vi.fn()
    const wrapper = mount(AccountDeletion)
    await flushPromises()
    expect(wrapper.find('.qa-del-login').text()).toBe('Autentificare')
    expect(wrapper.find('a[href="mailto:george@qualiadept.eu?subject=ro"]').exists()).toBe(true)
    expect(wrapper.find('.qa-del-send').exists()).toBe(false)
    expect(wrapper.text()).toContain('automat la 7 zile după cerere')
    expect(wrapper.text()).not.toContain('30 de zile')
    expect(getMock).not.toHaveBeenCalled()
    await wrapper.find('.qa-del-login').trigger('click')
    expect(window.__qualiadeptKindeLogin).toHaveBeenCalledTimes(1)
  })

  it('signed-in: send stays disabled until ticked, then shows the dates, the last day to cancel and the e-mail', async () => {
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
    expect(done).toContain('Am primit cererea ta pe 24 decembrie 2026.')
    expect(done).toContain('Ștergem contul pe 31 decembrie 2026.')
    expect(done).toContain('Ți-am trimis confirmarea la ana@exemplu.ro.')
    expect(done).toContain('Poți anula până pe 30 decembrie 2026, inclusiv.')
    expect(done).toContain('Verifică dosarul Spam')
    expect(wrapper.find('.qa-del-cancel').text()).toBe('Anulează cererea')
    expect(wrapper.find('a[href^="mailto:"]').exists()).toBe(false)
  })

  it('shows the open request on load instead of the form', async () => {
    auth.user = STUDENT
    getMock.mockResolvedValue({ request: REQUEST })
    const wrapper = mount(AccountDeletion)
    await flushPromises()
    expect(wrapper.find('.qa-del-done').exists()).toBe(true)
    expect(wrapper.find('.qa-del-send').exists()).toBe(false)
    expect(wrapper.find('.qa-del-cancel').exists()).toBe(true)
  })

  it('a held request (PRO in the last 14 days) says why and shows the latest date', async () => {
    auth.user = STUDENT
    getMock.mockResolvedValue({ request: HELD })
    const wrapper = mount(AccountDeletion)
    await flushPromises()
    const held = wrapper.find('.qa-del-held').text()
    expect(held).toContain('ultimele 14 zile')
    expect(held).toContain('cel târziu pe 23 ianuarie 2027')
    expect(wrapper.find('.qa-del-until').exists()).toBe(false)
    expect(wrapper.find('.qa-del-cancel').exists()).toBe(true)
  })

  it('the cancel button cancels the request; a new request starts from an unticked form', async () => {
    auth.user = STUDENT
    getMock.mockResolvedValue({ request: REQUEST })
    cancelMock.mockResolvedValue({ request: null, cancelled: true })
    const wrapper = mount(AccountDeletion)
    await flushPromises()
    await wrapper.find('.qa-del-cancel').trigger('click')
    await flushPromises()
    expect(cancelMock).toHaveBeenCalledTimes(1)
    expect(wrapper.find('.qa-del-cancelled').text()).toContain('Cererea de ștergere a fost anulată.')
    await wrapper.find('.qa-del-again').trigger('click')
    expect(wrapper.find('.qa-del-send').exists()).toBe(true)
    expect(wrapper.find('.qa-del-confirm').element.checked).toBe(false)
  })

  it('cancel errors: too late, or the e-mail way', async () => {
    auth.user = STUDENT
    getMock.mockResolvedValue({ request: REQUEST })
    cancelMock.mockRejectedValueOnce(httpError('TOO_LATE', 409)).mockRejectedValueOnce(httpError('HTTP_500', 500))
    const wrapper = mount(AccountDeletion)
    await flushPromises()
    await wrapper.find('.qa-del-cancel').trigger('click')
    await flushPromises()
    expect(wrapper.find('[role="alert"]').text()).toContain('Ștergerea a început deja')
    expect(wrapper.find('[role="alert"] a').exists()).toBe(false)
    await wrapper.find('.qa-del-cancel').trigger('click')
    await flushPromises()
    expect(wrapper.find('[role="alert"]').text()).toContain('Nu am putut anula cererea')
    expect(wrapper.find('[role="alert"] a').attributes('href')).toBe('mailto:george@qualiadept.eu?subject=ro')
    expect(wrapper.find('.qa-del-done').exists()).toBe(true)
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

  it('says so when there were too many requests today', async () => {
    auth.user = STUDENT
    sendMock.mockRejectedValue(httpError('TOO_MANY_REQUESTS', 429))
    const wrapper = mount(AccountDeletion)
    await flushPromises()
    await wrapper.find('.qa-del-confirm').setValue(true)
    await wrapper.find('.qa-del-send').trigger('click')
    await flushPromises()
    expect(wrapper.find('[role="alert"]').text()).toContain('3 cereri azi')
  })

  it('uses its own dates when the server confirms without them, and promises no e-mail', async () => {
    auth.user = { id: 'kp_9', email: null, name: null }
    sendMock.mockResolvedValue({})
    const wrapper = mount(AccountDeletion)
    await flushPromises()
    expect(wrapper.find('.qa-del-email').text()).toBe('Student')
    await wrapper.find('.qa-del-confirm').setValue(true)
    await wrapper.find('.qa-del-send').trigger('click')
    await flushPromises()
    const done = wrapper.find('.qa-del-done').text()
    expect(done).toContain('31 decembrie 2026')
    expect(done).not.toContain('Ți-am trimis')
    expect(done).not.toContain('Spam')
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
    const done = wrapper.find('.qa-del-done').text()
    expect(done).toContain('24 December 2026')
    expect(done).toContain('We’ll delete the account on 31 December 2026.')
    expect(done).toContain('You can cancel until 30 December 2026, inclusive.')
    expect(wrapper.find('.qa-del-cancel').text()).toBe('Cancel the request')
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

describe('AccountDeletion: cancel link from the e-mail', () => {
  beforeEach(() => {
    route.path = '/ro/delete-account.html'
    auth.user = null
    link.token = TOKEN
    for (const m of [getMock, sendMock, cancelMock, peekMock, cancelLinkMock]) m.mockReset()
    peekMock.mockResolvedValue({ request: REQUEST, email: 'a•••••a@exemplu.ro' })
    cancelLinkMock.mockResolvedValue({ cancelled: true })
  })

  it('opening the link only shows the request; it cancels on "Da, anulează"', async () => {
    const wrapper = mount(AccountDeletion)
    await flushPromises()
    expect(peekMock).toHaveBeenCalledWith(TOKEN)
    expect(cancelLinkMock).not.toHaveBeenCalled()
    expect(getMock).not.toHaveBeenCalled()
    expect(wrapper.find('.qa-del-h').text()).toBe('Anulezi cererea de ștergere?')
    const text = wrapper.find('.qa-del-link-confirm').text()
    expect(text).toContain('a•••••a@exemplu.ro')
    expect(text).toContain('trimisă pe 24 decembrie 2026')
    expect(text).toContain('ștergem contul pe 31 decembrie 2026')
    expect(wrapper.find('.qa-del-link-no').attributes('href')).toBe('/ro/')

    await wrapper.find('.qa-del-link-yes').trigger('click')
    await flushPromises()
    expect(cancelLinkMock).toHaveBeenCalledWith(TOKEN)
    expect(wrapper.find('.qa-del-h').text()).toBe('Cererea a fost anulată')
    expect(wrapper.find('.qa-del-link-done').text()).toContain('Contul tău rămâne activ')
  })

  it('a used, expired or unknown link says it is no longer valid and offers the sign-in', async () => {
    window.__qualiadeptKindeLogin = vi.fn()
    peekMock.mockRejectedValue(httpError('TOKEN_NOT_VALID', 404))
    const wrapper = mount(AccountDeletion)
    await flushPromises()
    expect(wrapper.find('.qa-del-h').text()).toBe('Linkul nu mai este valabil')
    await wrapper.find('.qa-del-login').trigger('click')
    expect(window.__qualiadeptKindeLogin).toHaveBeenCalledTimes(1)
    expect(cancelLinkMock).not.toHaveBeenCalled()
    delete window.__qualiadeptKindeLogin
  })

  it('a server error keeps the request and offers a retry', async () => {
    peekMock.mockRejectedValueOnce(httpError('HTTP_502', 502))
    const wrapper = mount(AccountDeletion)
    await flushPromises()
    expect(wrapper.find('.qa-del-h').text()).toBe('Nu am putut verifica linkul')
    expect(wrapper.find('[role="alert"]').text()).toContain('Cererea ta nu s-a schimbat')
    await wrapper.find('.qa-del-retry').trigger('click')
    await flushPromises()
    expect(peekMock).toHaveBeenCalledTimes(2)
    expect(wrapper.find('.qa-del-link-yes').exists()).toBe(true)
  })

  it('a link that stopped working between opening and the button says so', async () => {
    cancelLinkMock.mockRejectedValue(httpError('TOKEN_NOT_VALID', 404))
    const wrapper = mount(AccountDeletion)
    await flushPromises()
    await wrapper.find('.qa-del-link-yes').trigger('click')
    await flushPromises()
    expect(wrapper.find('.qa-del-h').text()).toBe('Linkul nu mai este valabil')
  })

  it('English link page', async () => {
    route.path = '/en/delete-account.html'
    const wrapper = mount(AccountDeletion)
    await flushPromises()
    expect(wrapper.find('.qa-del-h').text()).toBe('Cancel the deletion request?')
    expect(wrapper.find('.qa-del-link-yes').text()).toBe('Yes, cancel it')
    expect(wrapper.find('.qa-del-link-no').text()).toBe('No, keep the request')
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

  // P2-3 follow-up (a), 31 Dec 2026: like the desktop badge, the first name with the e-mail below it
  it('shows the first name with the e-mail below it, and only the e-mail without a first name', async () => {
    auth.user = { ...STUDENT, firstName: 'Ana' }
    const wrapper = mount(AccountScreenMenu)
    await flushPromises()
    expect(wrapper.find('[data-testid="account-screen-name"]').text()).toBe('Ana')
    expect(wrapper.find('.qa-account-screen-email').text()).toBe('ana@exemplu.ro')
    expect(wrapper.findAll('p').map((p) => p.classes()[0])).toEqual(['qa-account-screen-h', 'qa-account-screen-name', 'qa-account-screen-email'])
    wrapper.unmount()

    auth.user = { ...STUDENT, firstName: null }
    const noName = mount(AccountScreenMenu)
    await flushPromises()
    expect(noName.find('[data-testid="account-screen-name"]').exists()).toBe(false)
    expect(noName.find('.qa-account-screen-email').text()).toBe('ana@exemplu.ro')
  })
})
