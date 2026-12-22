// @vitest-environment node
// P2-3 (22 Dec 2026): signed-in visitors don't see the guest version of the page (Autentificare,
// Cont gratuit, "Salvează progresul (gratuit)") for the 1-3 s before Kinde answers.
import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import { EARLY_PAGE_CLASS_SCRIPT } from '../../.vitepress/buildHelpers.mjs'
import { SIGNED_IN_FLAG, POST_LOGOUT_KEY, getPostLogoutRedirect } from '../../.vitepress/theme/utils.mjs'

const read = (p) => fs.readFileSync(path.join(process.cwd(), p), 'utf8')

function runEarly(store = {}) {
  const classes = new Set()
  let timer = null
  const classList = {
    add: (...c) => c.forEach((x) => classes.add(x)),
    remove: (...c) => c.forEach((x) => classes.delete(x))
  }
  const storage = { getItem: (k) => (k in store ? store[k] : null) }
  vm.runInNewContext(EARLY_PAGE_CLASS_SCRIPT, {
    location: { pathname: '/ro/' },
    document: { documentElement: { classList } },
    window: { localStorage: storage },
    localStorage: storage,
    setTimeout: (fn) => { timer = fn }
  })
  return { classes, timer }
}

describe('P2-3 signed-in flag before the first paint', () => {
  it('guests get no signed-in classes', () => {
    const { classes, timer } = runEarly({})
    expect(classes.has('qa-signed-in')).toBe(false)
    expect(classes.has('qa-auth-pending')).toBe(false)
    expect(timer).toBeNull()
  })

  it('a remembered sign-in hides guest buttons at once and stops waiting after a timeout', () => {
    const { classes, timer } = runEarly({ [SIGNED_IN_FLAG]: '1' })
    expect(classes.has('qa-signed-in')).toBe(true)
    expect(classes.has('qa-auth-pending')).toBe(true)
    timer()
    expect(classes.has('qa-auth-pending')).toBe(false)
    expect(classes.has('qa-signed-in')).toBe(true)
  })

  it('the head script and index.mjs use the same flag name', () => {
    expect(EARLY_PAGE_CLASS_SCRIPT).toContain(`'${SIGNED_IN_FLAG}'`)
    const index = read('.vitepress/theme/index.mjs')
    expect(index).toContain("setItem(SIGNED_IN_FLAG, '1')")
    expect(index).toContain('removeItem(SIGNED_IN_FLAG)')
    expect(index).toContain("classList.toggle('qa-signed-in', Boolean(isAuth))")
    expect(index).toContain("classList.remove('qa-auth-pending')")
  })

  it('custom.css hides every guest-only button for signed-in visitors', () => {
    const css = read('.vitepress/theme/custom.css')
    for (const sel of ['a[href*="mode=register"]', '.qa-mobile-signup', '.btn-start-free', '.btn-free-account', '.lesson-sync-btn']) {
      expect(css).toContain('html.qa-signed-in ' + sel)
    }
    expect(css).toContain('html.qa-auth-pending .VPNavBar a[href*="/auth"]')
  })
})

describe('P2-3 back to the same page after signing out', () => {
  it('accepts only same-site /ro and /en pages', () => {
    expect(getPostLogoutRedirect('/en/sessions/python-for-testing/syllabus')).toBe('/en/sessions/python-for-testing/syllabus')
    expect(getPostLogoutRedirect('/ro/')).toBe('/ro/')
    expect(getPostLogoutRedirect('/ro/certificates.html?x=1#top')).toBe('/ro/certificates.html')
    for (const bad of ['//evil.com', 'https://evil.com/ro/', '/de/', '/ro/auth.html', '/en/auth', '/ro/../admin', '', null, undefined]) {
      expect(getPostLogoutRedirect(bad)).toBeNull()
    }
  })

  it('index.mjs uses the remembered page on the logout landing', () => {
    const index = read('.vitepress/theme/index.mjs')
    expect(index).toContain('getPostLogoutRedirect(window.localStorage.getItem(POST_LOGOUT_KEY))')
    expect(index).toContain("postAuthTarget || afterLogout || '/ro/'")
    expect(POST_LOGOUT_KEY).toBe('qa_post_logout_path')
  })
})
