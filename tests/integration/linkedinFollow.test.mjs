import { describe, it, expect, vi, beforeEach } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { mount, flushPromises } from '@vue/test-utils'

const { routeState } = vi.hoisted(() => ({ routeState: { path: '/en/sessions/python-for-testing/session-3' } }))

vi.mock('vitepress', () => ({
  useRoute: () => routeState,
  useRouter: () => ({ go: vi.fn() }),
  useData: () => ({ lang: { value: 'ro' }, isDark: { value: false } }),
  inBrowser: true
}))

vi.mock('../../.vitepress/theme/supabase.mjs', () => ({
  SUPABASE_CONFIG: { url: '', anonKey: '' },
  getSupabaseClient: () => null,
  getVisitorIdentifier: () => 'test-visitor',
  fetchReactions: vi.fn(async () => ({ counts: {}, userReactions: [] })),
  toggleReactionDb: vi.fn(async () => ({ active: true })),
  fetchComments: vi.fn(async () => null),
  postCommentDb: vi.fn(async () => null),
  updateCommentLikesDb: vi.fn(async () => null),
  deleteCommentDb: vi.fn(async () => null),
  subscribeToRealtime: vi.fn(() => null)
}))

import LessonEnd from '../../.vitepress/theme/components/LessonEnd.vue'
import ArticleInteractions from '../../.vitepress/theme/components/ArticleInteractions.vue'
import { LINKEDIN_PAGE_URL, LINKEDIN_ORGANIZATION_ID, SUPPORT_COPY } from '../../.vitepress/theme/supportConfig.mjs'
import { COURSES_CATALOG } from '../../.vitepress/theme/coursesCatalog.mjs'

const read = (p) => fs.readFileSync(path.join(process.cwd(), p), 'utf8')
const n = COURSES_CATALOG.length
const free = COURSES_CATALOG.filter((c) => !c.isPro && !c.freemium).length

// 25 Dec 2026: LinkedIn company page linked from lessons, articles and certificates;
// the last hardcoded course counts (support boxes, Android card) now come from the catalog.
describe('Layer 2 — LinkedIn follow links and catalog-based counts', () => {
  beforeEach(() => {
    delete window.Capacitor
    routeState.path = '/en/sessions/python-for-testing/session-3'
  })

  it('points to the QualiAdept company page', () => {
    expect(LINKEDIN_PAGE_URL).toBe('https://www.linkedin.com/company/qualiadept/')
    expect(LINKEDIN_ORGANIZATION_ID).toBe('106321763')
  })

  it('lesson extras show one calm LinkedIn line (EN and RO), opened in a new tab, not inside the app', async () => {
    const en = mount(LessonEnd, { props: { part: 'extras' } })
    const a = en.find('[data-testid="lesson-linkedin"] a')
    expect(a.attributes('href')).toBe(LINKEDIN_PAGE_URL)
    expect(a.attributes('target')).toBe('_blank')
    expect(a.attributes('rel')).toContain('noopener')
    expect(en.find('[data-testid="lesson-linkedin"]').text()).toContain('follow QualiAdept')

    routeState.path = '/ro/sessions/masterclass-qa-manual/session-5'
    const ro = mount(LessonEnd, { props: { part: 'extras' } })
    expect(ro.find('[data-testid="lesson-linkedin"]').text()).toContain('urmărește QualiAdept')

    window.Capacitor = { isNativePlatform: () => true }
    const app = mount(LessonEnd, { props: { part: 'extras' } })
    await app.vm.$nextTick()
    expect(app.find('[data-testid="lesson-linkedin"]').exists()).toBe(false)
  })

  it('articles show the LinkedIn line above the reactions', async () => {
    routeState.path = '/ro/articles/ghid-selectoare-playwright'
    const w = mount(ArticleInteractions, { props: { articleId: 'test-article' } })
    await flushPromises()
    const line = w.find('[data-testid="article-linkedin"]')
    expect(line.exists()).toBe(true)
    expect(line.find('a').attributes('href')).toBe(LINKEDIN_PAGE_URL)
    expect(line.find('a').attributes('rel')).toContain('noopener')
    expect(line.text()).toContain('urmărește QualiAdept')
  })

  it('support boxes use the catalog counts in RO and EN', () => {
    expect(SUPPORT_COPY.ro.bannerDesc).toContain(`${free} din ${n} cursuri`)
    expect(SUPPORT_COPY.en.bannerDesc).toContain(`${free} of ${n} courses`)
    expect(SUPPORT_COPY.ro.trustPills).toContain(`${free} cursuri gratuite`)
    expect(SUPPORT_COPY.en.trustPills).toContain(`${free} free courses`)
  })

  it('the Android download card counts courses from the catalog, with no fixed number', () => {
    const card = read('.vitepress/theme/components/AndroidAppDownloadCard.vue')
    expect(card).toContain("import { COURSES_CATALOG } from '../coursesCatalog.mjs'")
    expect(card).toContain('All ${courseCount} courses')
    expect(card).toContain('Toate cele ${courseCount} cursuri')
    expect(card).not.toMatch(/All \d+ courses|cele \d+ cursuri/)
  })
})
