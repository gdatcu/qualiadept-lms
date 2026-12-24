// Play sprint item 3 (24 Dec 2026): which build is running.
// The Google Play app and the APK on qualiadept.eu ship the same web bundle. Only the qualiadept.eu
// APK has the in-app updater (window.QualiAdeptUpdater, android/app/src/selfupdate); the Google Play
// build leaves it out (android/app/src/play, PR #22). So: native app without the updater = Play build.
// Google Play's Payments policy allows no links or wording that send people to pay outside Google Play,
// so html.qa-play hides every Buy Me a Coffee / Shop / PRO purchase link (custom.css). The same rule
// runs before the first paint in EARLY_PAGE_CLASS_SCRIPT (.vitepress/buildHelpers.mjs).
export const PLAY_BUILD_CLASS = 'qa-play'

export function isPlayBuild(win = typeof window !== 'undefined' ? window : undefined) {
  try {
    if (!win?.Capacitor?.isNativePlatform?.()) return false
    return !win.QualiAdeptUpdater
  } catch {
    return false
  }
}
