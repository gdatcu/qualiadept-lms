// @vitest-environment jsdom
// P2-3 (22 Dec 2026): signing out forgets the signed-in flag and remembers the page.
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { handleRouteGuard, SIGNED_IN_FLAG, POST_LOGOUT_KEY } from '../../.vitepress/theme/utils.mjs'

describe('P2-3 sign out', () => {
  beforeEach(() => {
    window.localStorage.clear()
    document.documentElement.className = ''
  })

  it('clears the flag and the signed-in class, remembers the page, then calls Kinde logout', async () => {
    window.localStorage.setItem(SIGNED_IN_FLAG, '1')
    document.documentElement.classList.add('qa-signed-in')
    const kinde = { login: vi.fn(), register: vi.fn(), logout: vi.fn() }
    const result = await handleRouteGuard({
      to: '/en/auth',
      isAuth: true,
      pathname: '/en/sessions/python-for-testing/syllabus',
      kindeClient: kinde
    })
    expect(result).toBe(false)
    expect(kinde.logout).toHaveBeenCalledTimes(1)
    expect(window.localStorage.getItem(SIGNED_IN_FLAG)).toBeNull()
    expect(window.localStorage.getItem(POST_LOGOUT_KEY)).toBe('/en/sessions/python-for-testing/syllabus')
    expect(document.documentElement.classList.contains('qa-signed-in')).toBe(false)
  })

  it('a signed-in click on "Cont gratuit" does not sign out or clear the flag', async () => {
    window.localStorage.setItem(SIGNED_IN_FLAG, '1')
    const kinde = { login: vi.fn(), register: vi.fn(), logout: vi.fn() }
    await handleRouteGuard({ to: '/ro/auth?mode=register', isAuth: true, pathname: '/ro/', kindeClient: kinde, showToastFn: vi.fn() })
    expect(kinde.logout).not.toHaveBeenCalled()
    expect(window.localStorage.getItem(SIGNED_IN_FLAG)).toBe('1')
  })
})
