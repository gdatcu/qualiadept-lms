import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { INTERACTIVE_CHALLENGES, getInteractiveChallengeCount } from '../../.vitepress/theme/interactiveChallengesData.mjs'

describe('Interactive Challenges Registry (QA Manual & IT Made Easy)', () => {
  it('contains at least 75 bilingual challenges across QA Manual and IT Made Easy', () => {
    expect(getInteractiveChallengeCount()).toBeGreaterThanOrEqual(75)
  })

  it('validates schema, RO/EN parity, and answer bounds for every registered challenge', () => {
    for (const [id, c] of Object.entries(INTERACTIVE_CHALLENGES)) {
      expect(['choice', 'multi', 'spot', 'input', 'order']).toContain(c.mode)
      for (const lang of ['ro', 'en']) {
        const loc = c[lang]
        expect(loc, `${id}.${lang} missing`).toBeTruthy()
        expect(loc.title.length, `${id}.${lang}.title empty`).toBeGreaterThan(3)
        expect(loc.prompt.length, `${id}.${lang}.prompt empty`).toBeGreaterThan(10)
        expect(loc.explanation.length, `${id}.${lang}.explanation empty`).toBeGreaterThan(10)

        if (c.mode === 'choice') {
          expect(Array.isArray(loc.options)).toBe(true)
          expect(c.answer).toBeGreaterThanOrEqual(0)
          expect(c.answer).toBeLessThan(loc.options.length)
        } else if (c.mode === 'multi') {
          expect(Array.isArray(loc.options)).toBe(true)
          expect(Array.isArray(c.answer)).toBe(true)
          expect(c.answer.length).toBeGreaterThan(0)
          for (const idx of c.answer) {
            expect(idx).toBeGreaterThanOrEqual(0)
            expect(idx).toBeLessThan(loc.options.length)
          }
        } else if (c.mode === 'spot') {
          expect(Array.isArray(loc.lines)).toBe(true)
          expect(c.answer).toBeGreaterThanOrEqual(0)
          expect(c.answer).toBeLessThan(loc.lines.length)
        } else if (c.mode === 'order') {
          expect(Array.isArray(loc.steps)).toBe(true)
          expect(loc.steps.length).toBeGreaterThanOrEqual(3)
        } else if (c.mode === 'input') {
          expect(Array.isArray(c.accepted)).toBe(true)
          expect(c.accepted.length).toBeGreaterThan(0)
        }
      }
    }
  })

  it('ensures every <InteractiveChallenge id="..."> embedded in RO & EN lessons resolves in the registry', () => {
    const dirs = [
      'ro/sessions/masterclass-qa-manual',
      'en/sessions/masterclass-qa-manual',
      'ro/sessions/it-made-easy',
      'en/sessions/it-made-easy',
      'ro/sessions/security-testing-owasp',
      'en/sessions/security-testing-owasp',
      'ro/sessions/agentic-product-engineering'
    ]
    let totalRefs = 0
    for (const dir of dirs) {
      const fullDir = path.resolve(process.cwd(), dir)
      for (const file of fs.readdirSync(fullDir)) {
        if (!file.endsWith('.md')) continue
        const content = fs.readFileSync(path.join(fullDir, file), 'utf8')
        const matches = [...content.matchAll(/<InteractiveChallenge\s+id="([^"]+)"/g)]
        for (const m of matches) {
          totalRefs++
          expect(INTERACTIVE_CHALLENGES[m[1]], `Unknown challenge ID "${m[1]}" in ${dir}/${file}`).toBeDefined()
        }
      }
    }
    expect(totalRefs).toBeGreaterThanOrEqual(198)
  })
})
