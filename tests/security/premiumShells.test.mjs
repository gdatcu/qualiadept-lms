// @vitest-environment node
import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'

// Faza 1: the paid body of a premium lesson lives in the private repo and is served by the
// premium-content function. The public repo may only hold the lesson "shell".
const ROOT = process.cwd()

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name)
    if (e.isDirectory()) walk(full, out)
    else out.push(full)
  }
  return out
}

const lessonFiles = ['ro', 'en']
  .flatMap((lang) => walk(path.join(ROOT, lang, 'sessions', 'premium')))
  // Sub-sessions such as Module 3 PRO's session-3-2 are premium pages too, so they are checked the same way.
  .filter((f) => /[\\/]session-\d+(?:-\d+)?\.md$/.test(f))

function withoutFences(src) {
  return src.replace(/^(`{3,}|~{3,})[\s\S]*?^\1\s*$/gm, '')
}

describe('Faza 1 — paid lessons are not in the public repo', () => {
  it('finds the premium lesson pages', () => {
    expect(lessonFiles.length).toBeGreaterThanOrEqual(24)
  })

  it('also finds sub-session pages such as session-3-2', () => {
    const names = lessonFiles.map((f) => path.basename(f))
    expect(names).toContain('session-3-2.md')
  })

  it('every premium session page is a shell that loads its body from the server', () => {
    for (const f of lessonFiles) {
      const rel = path.relative(ROOT, f)
      const src = fs.readFileSync(f, 'utf8')
      const course = rel.split(/[\\/]/)[3]
      const lesson = path.basename(f, '.md')
      expect(src, rel).toContain(`<PremiumLesson course="${course}" lesson="${lesson}" />`)
      expect(withoutFences(src), `${rel} contains a paid chapter (## heading)`).not.toMatch(/^##\s+\S/m)
      expect(src.length, `${rel} is too big for a shell`).toBeLessThan(12000)
    }
  })

  it('ships no premium PDFs in public/', () => {
    const pdfs = walk(path.join(ROOT, 'public', 'pdfs', 'sessions', 'premium')).filter((f) => f.endsWith('.pdf'))
    expect(pdfs).toEqual([])
  })
})
