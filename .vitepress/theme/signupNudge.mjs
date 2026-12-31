// P2-8 (30 Dec 2026): a free-account suggestion for guests at the right moment.
// Four moments: a lesson marked as completed, an ISTQB simulator result, a passed interactive challenge,
// a passed lab (Python, Java/Kotlin, Linux and Security labs: the test run that passed, 31 Dec 2026).
// Rules: each moment is offered at most once per browser; it can be closed ("Not now"); it never
// blocks the page (an inline card in the page flow: no backdrop, no dialog, no focus change);
// nothing for signed-in learners; no buying wording, so the Google Play build can show it too.
// Privacy: the only thing kept is which moments were already shown and on which day, in this
// browser only (privacy §2 "Folosești site-ul fără cont": settings stay only in the browser).
// Nothing is sent anywhere; a click on the button is counted like every other sign-up button
// (signup_click with src=nudge_*, analytics.mjs).
import { getSyncState } from './cloudProgressSync.mjs'

export const SIGNUP_NUDGE_KEY = 'qualiadept_signup_nudges_v1'

/** Moment -> sign-up source (the `src` of the sign-up link, kept in the sign-up statistics). */
export const NUDGE_SOURCES = Object.freeze({
  lesson_done: 'nudge_lesson',
  istqb_result: 'nudge_istqb',
  challenge_passed: 'nudge_challenge',
  lab_passed: 'nudge_lab'
})

export const NUDGE_MOMENTS = Object.freeze(Object.keys(NUDGE_SOURCES))

const TEXTS = Object.freeze({
  ro: {
    lesson_done: {
      title: 'Lecția e marcată ca finalizată',
      text: 'Deocamdată progresul tău e salvat doar în acest browser. Cu un cont gratuit îl păstrezi și îl vezi pe telefon și pe laptop.'
    },
    istqb_result: {
      title: 'Rezultatul simulării e salvat doar în acest browser',
      text: 'Cu un cont gratuit păstrezi istoricul simulărilor și statisticile pe capitole, pe toate dispozitivele.'
    },
    challenge_passed: {
      title: 'Provocare rezolvată',
      text: 'Provocările rezolvate sunt salvate doar în acest browser. Cu un cont gratuit le ai pe telefon și pe laptop.'
    },
    lab_passed: {
      title: 'Laborator rezolvat',
      text: 'Laboratoarele rezolvate și codul tău sunt salvate doar în acest browser. Cu un cont gratuit le ai pe telefon și pe laptop.'
    }
  },
  en: {
    lesson_done: {
      title: 'Lesson marked as completed',
      text: 'For now your progress is saved in this browser only. With a free account you keep it and see it on your phone and laptop.'
    },
    istqb_result: {
      title: 'This simulation result is saved in this browser only',
      text: 'With a free account you keep your simulation history and chapter stats on all your devices.'
    },
    challenge_passed: {
      title: 'Challenge solved',
      text: 'Solved challenges are saved in this browser only. With a free account you have them on your phone and laptop.'
    },
    lab_passed: {
      title: 'Lab solved',
      text: 'Solved labs and your code are saved in this browser only. With a free account you have them on your phone and laptop.'
    }
  }
})

const LABELS = Object.freeze({
  ro: {
    region: 'Sugestie: cont gratuit',
    cta: 'Creează cont gratuit',
    later: 'Nu acum',
    note: 'Ce ai făcut până acum se adaugă automat în cont.'
  },
  en: {
    region: 'Suggestion: free account',
    cta: 'Create free account',
    later: 'Not now',
    note: 'What you have done so far is added to your account automatically.'
  }
})

const defaultWindow = () => (typeof window !== 'undefined' ? window : undefined)

export function nudgeCopy(moment, isEn = false) {
  return TEXTS[isEn ? 'en' : 'ro'][moment] || null
}

export function nudgeLabels(isEn = false) {
  return LABELS[isEn ? 'en' : 'ro']
}

/** Same sign-up route as the header button, with the moment as the source. */
export function nudgeSignupHref(moment, isEn = false) {
  const src = NUDGE_SOURCES[moment]
  if (!src) return null
  return `/${isEn ? 'en' : 'ro'}/auth.html?mode=register&src=${src}`
}

/**
 * Moments already shown in this browser: {} when none, null when the storage can't be read
 * (then nothing is offered, because "once" could not be kept).
 */
export function readShownMoments(storage) {
  if (!storage) return null
  let raw
  try {
    raw = storage.getItem(SIGNUP_NUDGE_KEY)
  } catch {
    return null
  }
  if (!raw) return {}
  try {
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
  } catch {
    return {}
  }
}

export function shouldOfferNudge(moment, { signedIn = false, authPending = false, shown = null } = {}) {
  if (!NUDGE_MOMENTS.includes(moment)) return false
  if (signedIn || authPending) return false
  if (!shown) return false
  return !shown[moment]
}

/** Remembers the moment (day only). Returns false if the browser refused to store it. */
export function markNudgeShown(moment, storage, now = Date.now()) {
  if (!NUDGE_MOMENTS.includes(moment)) return false
  const shown = readShownMoments(storage)
  if (!shown) return false
  const next = {}
  for (const m of NUDGE_MOMENTS) if (typeof shown[m] === 'string') next[m] = shown[m]
  next[moment] = new Date(now).toISOString().slice(0, 10)
  try {
    storage.setItem(SIGNUP_NUDGE_KEY, JSON.stringify(next))
    return true
  } catch {
    return false
  }
}

function hasRootClass(win, name) {
  try {
    return Boolean(win?.document?.documentElement?.classList?.contains(name))
  } catch {
    return false
  }
}

/** Signed in = a Kinde user in this tab, or the early signed-in class (P2-3) while Kinde answers. */
export function isSignedInNow(win = defaultWindow()) {
  try {
    if (getSyncState()?.isAuthenticated) return true
  } catch {
    // fall through to the page class
  }
  return hasRootClass(win, 'qa-signed-in')
}

/**
 * Checks and records one moment in a single step. True = show it now (first time, guest).
 * While sign-in is still being checked (html.qa-auth-pending) nothing is shown or recorded.
 */
export function claimSignupNudge(moment, win = defaultWindow()) {
  if (!win) return false
  let storage = null
  try {
    storage = win.localStorage || null
  } catch {
    storage = null
  }
  const ok = shouldOfferNudge(moment, {
    signedIn: isSignedInNow(win),
    authPending: hasRootClass(win, 'qa-auth-pending'),
    shown: readShownMoments(storage)
  })
  if (!ok) return false
  return markNudgeShown(moment, storage)
}
