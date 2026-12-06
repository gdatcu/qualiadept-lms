import { afterEach, vi } from 'vitest'

if (typeof window !== 'undefined') {
  if (typeof window.matchMedia !== 'function') {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation((query) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn()
      }))
    })
  }

  if (typeof window.scrollTo !== 'function') {
    window.scrollTo = vi.fn()
  }
}

afterEach(() => {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage?.clear()
      window.sessionStorage?.clear()
    } catch {
      // ignore storage errors in restricted environments
    }
  }
  if (typeof document !== 'undefined' && document.body) {
    document.body.innerHTML = ''
  }
})
