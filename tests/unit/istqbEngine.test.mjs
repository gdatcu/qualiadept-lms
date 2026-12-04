import { describe, it, expect } from 'vitest'
import {
  ISTQB_CHAPTERS,
  getTotalPoolStats,
  generateExamSet,
  evaluateExamSession
} from '../../.vitepress/theme/istqb/istqbEngine.mjs'

describe('ISTQB CTFL v4.0 Parametric Exam Engine', () => {
  it('exposes 3,800+ unique question pool capacity across all 6 syllabus chapters', () => {
    const stats = getTotalPoolStats()
    expect(stats.totalUniqueCapacity).toBeGreaterThanOrEqual(3800)
    expect(stats.chapters).toHaveLength(6)
    const sumQuota = stats.chapters.reduce((s, c) => s + c.quota, 0)
    expect(sumQuota).toBe(40)
  })

  it('assembles a 40-question official exam matching exact CTFL v4.0 chapter quotas (8/6/4/11/9/2) in RO & EN', () => {
    for (const lang of ['ro', 'en']) {
      const exam = generateExamSet({ mode: 'official', lang, seed: 202604 })
      expect(exam).toHaveLength(40)

      // Zero duplicate prompts
      const prompts = new Set(exam.map((q) => q.prompt))
      expect(prompts.size).toBe(40)

      // Exact official chapter counts
      const counts = {}
      for (const q of exam) {
        counts[q.chapter] = (counts[q.chapter] || 0) + 1
        expect(q.options.length).toBeGreaterThanOrEqual(4)
        expect(new Set(q.options).size).toBe(q.options.length)
        expect(q.correct.length).toBe(q.multi ? 2 : 1)
        for (const idx of q.correct) {
          expect(idx).toBeGreaterThanOrEqual(0)
          expect(idx).toBeLessThan(q.options.length)
        }
        expect(q.explanation.length).toBeGreaterThan(20)
      }

      for (const ch of ISTQB_CHAPTERS) {
        expect(counts[ch.id]).toBe(ch.quota)
      }
    }
  })

  it('supports Chapter & K3-only precision drills cleanly', () => {
    const drill = generateExamSet({
      mode: 'practice',
      count: 20,
      chapters: [4, 5],
      kLevels: ['K3'],
      lang: 'en',
      seed: 9911
    })
    expect(drill).toHaveLength(20)
    for (const q of drill) {
      expect([4, 5]).toContain(q.chapter)
      expect(q.kLevel).toBe('K3')
    }
  })

  it('grades single-choice and strict all-or-nothing 2-of-5 questions with 65% pass threshold', () => {
    const mockQuestions = [
      { id: 'q1', chapter: 1, kLevel: 'K1', multi: false, correct: [1], options: ['a', 'b', 'c', 'd'] },
      { id: 'q2', chapter: 4, kLevel: 'K3', multi: false, correct: [0], options: ['a', 'b', 'c', 'd'] },
      { id: 'q3', chapter: 4, kLevel: 'K3', multi: true, correct: [1, 3], options: ['a', 'b', 'c', 'd', 'e'] },
      { id: 'q4', chapter: 5, kLevel: 'K2', multi: true, correct: [0, 2], options: ['a', 'b', 'c', 'd', 'e'] }
    ]

    // Partial credit on q4 ([0] instead of [0, 2]) MUST count as wrong per ISTQB rules!
    const res = evaluateExamSession(mockQuestions, {
      q1: [1],
      q2: [0],
      q3: [3, 1], // reversed order should still pass!
      q4: [0]
    })

    expect(res.correctCount).toBe(3)
    expect(res.wrongCount).toBe(1)
    expect(res.percentage).toBe(75)
    expect(res.passed).toBe(true)
    expect(res.weakestChapter.id).toBe(5)
    expect(res.weakestChapter.percentage).toBe(0)
  })
})
