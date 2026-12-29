// P2-4 (29 Dec 2026): videos and slides in lessons load only when the learner asks for them.
// A YouTube embed costs ~2.8 MB and a Google Slides embed ~12 MB on every page open, and both
// held the page's load event back. The privacy page already says these services get data
// "when you open a video or presentation": now that is exactly when they do.

const YOUTUBE_EMBED = /^https:\/\/www\.youtube(?:-nocookie)?\.com\/embed\/([A-Za-z0-9_-]{6,20})(\?[^#]*)?(?:#.*)?$/
const SLIDES_EMBED = /^https:\/\/docs\.google\.com\/presentation\/d\/e\/[A-Za-z0-9_-]+\/(?:pubembed|embed)(?:[?#].*)?$/

const TEXT = {
  ro: {
    youtube: { button: 'Pornește înregistrarea', note: 'Video de pe YouTube. Se încarcă doar când apeși.', label: 'Înregistrarea sesiunii' },
    slides: { button: 'Deschide prezentarea', note: 'Prezentare Google Slides. Se încarcă doar când o deschizi.', label: 'Prezentarea sesiunii' }
  },
  en: {
    youtube: { button: 'Play the recording', note: 'YouTube video. It loads only when you press play.', label: 'Session recording' },
    slides: { button: 'Open the presentation', note: 'Google Slides presentation. It loads only when you open it.', label: 'Session presentation' }
  }
}

/**
 * What a lesson embed shows before and after the click.
 * Returns null for any address that is not a YouTube or Google Slides embed (nothing is shown).
 */
export function embedInfo(src, lang = 'ro') {
  const t = TEXT[lang === 'en' ? 'en' : 'ro']
  const url = String(src || '').trim()
  const yt = url.match(YOUTUBE_EMBED)
  if (yt) {
    // keep the embed's own options (e.g. ?start=90) and add autoplay, since the learner already pressed play
    const query = yt[2] && yt[2].length > 1 ? `${yt[2]}&autoplay=1` : '?autoplay=1'
    return { kind: 'youtube', playSrc: `https://www.youtube-nocookie.com/embed/${yt[1]}${query}`, ...t.youtube }
  }
  if (SLIDES_EMBED.test(url)) {
    return { kind: 'slides', playSrc: url, ...t.slides }
  }
  return null
}
