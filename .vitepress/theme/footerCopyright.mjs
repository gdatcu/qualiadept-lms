export const COPYRIGHT_START_YEAR = 2024

export function formatCopyrightYears(year = new Date().getFullYear()) {
  const numericYear = Number.isInteger(year) ? year : new Date().getFullYear()
  return numericYear > COPYRIGHT_START_YEAR
    ? `${COPYRIGHT_START_YEAR}–${numericYear}`
    : String(COPYRIGHT_START_YEAR)
}

export function formatFooterCopyright(lang, year = new Date().getFullYear()) {
  const years = formatCopyrightYears(year)
  const rights = lang === 'en' ? 'All rights reserved.' : 'Toate drepturile rezervate.'
  return `© ${years} QualiAdept · DATCU GEORGE-CRISTIAN PFA. ${rights}`
}

// Advance the rendered copyright year on the client when a new year begins before the next deploy,
// without ever downgrading if a visitor's device clock is behind the build year.
export function syncFooterCopyright(doc = typeof document !== 'undefined' ? document : null, year = new Date().getFullYear()) {
  if (!doc || !Number.isInteger(year) || year <= COPYRIGHT_START_YEAR) return false
  let updated = false
  doc.querySelectorAll('.VPFooter .copyright').forEach((el) => {
    const text = el.textContent || ''
    const match = text.match(/©\s*(\d{4})(?:[–-](\d{4}))?/)
    if (!match) return
    const renderedEndYear = Number(match[2] || match[1])
    if (year > renderedEndYear) {
      el.textContent = text.replace(match[0], `© ${formatCopyrightYears(year)}`)
      updated = true
    }
  })
  return updated
}
