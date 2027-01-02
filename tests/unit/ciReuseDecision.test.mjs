// @vitest-environment node
// CI fast plan 3/3 (30 Dec 2026): on a push to main, Deploy ships the artifacts the PR's own run
// built and tested only when that is provably the same, fully tested build. These tests pin every
// rule of scripts/ci-reuse-decision.mjs: no deploy of a reused build unless every test job of the
// source run passed, the tree is identical, the artifacts exist and the build number goes up.
// CI fast plan 4a (30 Dec 2026): Deploy downloads the reused build from the source run itself and
// checks the APK again, so the step outputs it reads are pinned too (outputLines).
// CI fast plan 5 (30 Dec 2026): both APK checks also require the APK's apk-info.json tree to equal the
// merge commit's tree (output merge_tree), so a reused APK is provably built from the deployed tree.
// L-1 (1 Jan 2027): every PR reports the required checks, through two PR-only jobs (the changes job and
// the one check for every Playwright shard); the source run must have both, passed (PR_ONLY_JOBS).
import { describe, it, expect } from 'vitest'
import {
  decideReuse,
  pickSourceRun,
  run,
  outputLines,
  REQUIRED_TEST_JOBS,
  PR_ONLY_JOBS,
  NOT_RUN_ON_PRS,
  REQUIRED_ARTIFACTS,
  WORKFLOW_PATH,
  LIVE_VERSION_URL
} from '../../scripts/ci-reuse-decision.mjs'
import { buildApkMetadata } from '../../scripts/apkCleanupUtils.mjs'

const REPO = 'gdatcu/qualiadept-lms'
const MAIN_BEFORE = 'a'.repeat(40)
const HEAD = 'b'.repeat(40)
const MERGE = 'c'.repeat(40)
// a real tree id is 40 hex characters (CI fast plan 5: merge_tree must be one)
const TREE = '7'.repeat(40)

const prRun = (over = {}) => ({
  id: 9001,
  run_number: 350,
  event: 'pull_request',
  head_sha: HEAD,
  path: WORKFLOW_PATH,
  head_repository: { full_name: REPO },
  status: 'completed',
  conclusion: 'success',
  html_url: 'https://github.com/gdatcu/qualiadept-lms/actions/runs/9001',
  ...over
})
const passedJobs = () => [
  ...REQUIRED_TEST_JOBS.map((name) => ({ name, status: 'completed', conclusion: 'success' })),
  ...PR_ONLY_JOBS.map((name) => ({ name, status: 'completed', conclusion: 'success' })),
  ...NOT_RUN_ON_PRS.map((name) => ({ name, status: 'completed', conclusion: 'skipped' }))
]
const arts = () => REQUIRED_ARTIFACTS.map((name) => ({ name, expired: false }))

const facts = (over = {}) => ({
  repo: REPO,
  merge: { sha: MERGE, tree: TREE, parents: [MAIN_BEFORE, HEAD] },
  prHead: { sha: HEAD, tree: TREE },
  compare: { behind_by: 0, ahead_by: 1 },
  runs: [prRun()],
  jobs: { 9001: passedJobs() },
  artifacts: { 9001: arts() },
  live: { buildNumber: 347 },
  counts: { images: 2241, pdfs: 209 },
  ...over
})

describe('reuse decision: the happy path', () => {
  it('reuses a fully tested PR build of the identical tree with a higher build number', () => {
    const d = decideReuse(facts())
    expect(d.reasons).toEqual([])
    expect(d.reuse).toBe(true)
    expect(d.run.id).toBe(9001)
    expect(d.buildNumber).toBe(350)
    expect(d.versionRule).toBe('live')
  })

  it('lists every test job of the pipeline, one per Playwright shard', () => {
    expect(REQUIRED_TEST_JOBS).toHaveLength(6)
    expect(REQUIRED_TEST_JOBS.filter((n) => n.includes('Playwright'))).toHaveLength(2)
    // CI fast plan 4: the Build job and the Layer 1, 2 & 4 tests are two jobs, both required
    expect(REQUIRED_TEST_JOBS).toContain('Build — Production Site & Mobile Bundle')
    expect(REQUIRED_TEST_JOBS).toContain('Layers 1, 2 & 4 — Static, Unit, Security & Dependency Audit')
    expect(REQUIRED_TEST_JOBS).not.toContain('Layers 1, 2 & 4 Static + Build')
    expect(REQUIRED_ARTIFACTS).toEqual(['web-dist', 'android-release-apk', 'android-play-bundle'])
    expect(LIVE_VERSION_URL).toBe('https://qualiadept.eu/downloads/app/apk-info.json')
  })
})

describe('reuse decision: no deploy unless every test job of the source run passed', () => {
  for (const name of REQUIRED_TEST_JOBS) {
    for (const conclusion of ['failure', 'cancelled', 'skipped', 'timed_out', null]) {
      it(`refuses when "${name}" is ${conclusion}`, () => {
        const jobs = passedJobs().map((j) => (j.name === name ? { ...j, conclusion, status: conclusion ? 'completed' : 'in_progress' } : j))
        const d = decideReuse(facts({ jobs: { 9001: jobs } }))
        expect(d.reuse).toBe(false)
        expect(d.reasons.join('\n')).toContain(name)
      })
    }
    it(`refuses when "${name}" is missing or there twice`, () => {
      const without = passedJobs().filter((j) => j.name !== name)
      expect(decideReuse(facts({ jobs: { 9001: without } })).reuse).toBe(false)
      const twice = [...passedJobs(), { name, status: 'completed', conclusion: 'success' }]
      expect(decideReuse(facts({ jobs: { 9001: twice } })).reuse).toBe(false)
    })
  }

  it('refuses a source run from before CI fast plan 4 (one "Static + Build" job, tests inside)', () => {
    const old = passedJobs().filter((j) => !/^(Build — |Layers 1, 2 & 4 — )/.test(j.name))
    old.push({ name: 'Layers 1, 2 & 4 Static + Build', status: 'completed', conclusion: 'success' })
    expect(old).toHaveLength(REQUIRED_TEST_JOBS.length - 1 + PR_ONLY_JOBS.length + NOT_RUN_ON_PRS.length)
    const d = decideReuse(facts({ jobs: { 9001: old } }))
    expect(d.reuse).toBe(false)
    expect(d.reasons.join('\n')).toContain('unexpected job "Layers 1, 2 & 4 Static + Build"')
  })

  // L-1: the changes job and the one check for every Playwright shard run on PRs only. A docs-only PR
  // run (changes said "docs only", so the test jobs were skipped) or a run from before L-1 (no such
  // jobs) is never reused.
  for (const name of PR_ONLY_JOBS) {
    for (const conclusion of ['failure', 'cancelled', 'skipped', null]) {
      it(`refuses when the PR-only job "${name}" is ${conclusion}`, () => {
        const jobs = passedJobs().map((j) => (j.name === name ? { ...j, conclusion, status: conclusion ? 'completed' : 'in_progress' } : j))
        const d = decideReuse(facts({ jobs: { 9001: jobs } }))
        expect(d.reuse).toBe(false)
        expect(d.reasons.join('\n')).toContain(`PR-only job "${name}"`)
      })
    }
    it(`refuses when the PR-only job "${name}" is missing or there twice`, () => {
      expect(decideReuse(facts({ jobs: { 9001: passedJobs().filter((j) => j.name !== name) } })).reuse).toBe(false)
      const twice = [...passedJobs(), { name, status: 'completed', conclusion: 'success' }]
      expect(decideReuse(facts({ jobs: { 9001: twice } })).reuse).toBe(false)
    })
  }

  it('lists the two PR-only jobs by their exact names', () => {
    expect(PR_ONLY_JOBS).toEqual(['Changed files (code or docs only)', 'Layers 3 & 4 — Playwright E2E, every shard passed'])
    for (const name of PR_ONLY_JOBS) {
      expect(REQUIRED_TEST_JOBS, name).not.toContain(name)
      expect(NOT_RUN_ON_PRS, name).not.toContain(name)
    }
  })

  it('refuses a source run from before L-1 (no PR-only jobs)', () => {
    const old = passedJobs().filter((j) => !PR_ONLY_JOBS.includes(j.name))
    const d = decideReuse(facts({ jobs: { 9001: old } }))
    expect(d.reuse).toBe(false)
    for (const name of PR_ONLY_JOBS) expect(d.reasons.join('\n')).toContain(`PR-only job "${name}": 0 in the source run`)
  })

  it('refuses a docs-only PR run: the test jobs were skipped on purpose', () => {
    const docs = passedJobs().map((j) => (REQUIRED_TEST_JOBS.includes(j.name) ? { ...j, conclusion: 'skipped' } : j))
    expect(decideReuse(facts({ jobs: { 9001: docs } })).reuse).toBe(false)
  })

  it('refuses an unknown job (a new test job the list does not know yet)', () => {
    const jobs = [...passedJobs(), { name: 'Layer 6 — Something new', status: 'completed', conclusion: 'success' }]
    expect(decideReuse(facts({ jobs: { 9001: jobs } })).reuse).toBe(false)
  })

  it('refuses when the deploy or reuse job ran in the source run', () => {
    for (const name of NOT_RUN_ON_PRS) {
      const jobs = passedJobs().map((j) => (j.name === name ? { ...j, conclusion: 'success' } : j))
      expect(decideReuse(facts({ jobs: { 9001: jobs } })).reuse, name).toBe(false)
    }
  })

  it('refuses when there are no jobs at all', () => {
    expect(decideReuse(facts({ jobs: {} })).reuse).toBe(false)
  })
})

describe('reuse decision: same tree, same repository, a passing PR run', () => {
  it('refuses a commit that is not a two-parent merge (squash, rebase, direct push)', () => {
    expect(decideReuse(facts({ merge: { sha: MERGE, tree: TREE, parents: [MAIN_BEFORE] } })).reuse).toBe(false)
    expect(decideReuse(facts({ merge: { sha: MERGE, tree: TREE, parents: [] } })).reuse).toBe(false)
  })

  it('refuses when the merge tree differs from the PR head tree', () => {
    expect(decideReuse(facts({ prHead: { sha: HEAD, tree: 'd'.repeat(40) } })).reuse).toBe(false)
  })

  it('refuses when the PR head did not contain main (the PR run tested another tree)', () => {
    expect(decideReuse(facts({ compare: { behind_by: 1, ahead_by: 1 } })).reuse).toBe(false)
    expect(decideReuse(facts({ compare: undefined })).reuse).toBe(false)
  })

  it('refuses when the PR head is not the second parent', () => {
    expect(decideReuse(facts({ prHead: { sha: 'e'.repeat(40), tree: TREE } })).reuse).toBe(false)
  })

  it('refuses a failed, unfinished, forked, non-PR or other-workflow run', () => {
    for (const over of [
      { conclusion: 'failure' },
      { conclusion: 'cancelled' },
      { status: 'in_progress', conclusion: null },
      { head_repository: { full_name: 'someone/qualiadept-lms' } },
      { head_repository: null },
      { event: 'push' },
      { event: 'workflow_dispatch' },
      { head_sha: 'e'.repeat(40) },
      { path: '.github/workflows/ftp-deploy-dry-run.yml' }
    ]) {
      expect(decideReuse(facts({ runs: [prRun(over)] })).reuse, JSON.stringify(over)).toBe(false)
    }
    expect(decideReuse(facts({ runs: [] })).reuse).toBe(false)
  })

  it('picks the newest run of the PR head, and only if that newest run passed', () => {
    const older = prRun({ id: 8000, run_number: 340 })
    expect(pickSourceRun([older, prRun()], { repo: REPO, headSha: HEAD }).id).toBe(9001)
    // PR #51 review nit: a newer run on the same commit that failed or is still running wins
    const failed = prRun({ id: 9500, run_number: 360, conclusion: 'failure' })
    expect(pickSourceRun([older, prRun(), failed], { repo: REPO, headSha: HEAD })).toBeNull()
    const running = prRun({ id: 9600, run_number: 361, status: 'in_progress', conclusion: null })
    expect(pickSourceRun([prRun(), running], { repo: REPO, headSha: HEAD })).toBeNull()
    expect(decideReuse(facts({ runs: [prRun(), running] })).reuse).toBe(false)
    // runs of other workflows, events or forks don't count as "newer"
    const fork = prRun({ id: 9700, run_number: 362, conclusion: 'failure', head_repository: { full_name: 'x/qualiadept-lms' } })
    const other = prRun({ id: 9800, run_number: 363, conclusion: 'failure', path: '.github/workflows/ftp-deploy-dry-run.yml' })
    expect(pickSourceRun([prRun(), fork, other], { repo: REPO, headSha: HEAD }).id).toBe(9001)
  })

  it('asks the API for every run of the PR head, not only the completed ones', async () => {
    const { fetchImpl, calls } = fakeFetch()
    await run({ env: ENV, fetchImpl })
    const q = calls.find((u) => u.includes('/runs?head_sha='))
    expect(q).toContain('event=pull_request')
    expect(q).not.toContain('status=')
  })
})

describe('reuse decision: artifacts and build number', () => {
  for (const name of REQUIRED_ARTIFACTS) {
    it(`refuses when ${name} is missing or expired`, () => {
      const missing = arts().filter((a) => a.name !== name)
      expect(decideReuse(facts({ artifacts: { 9001: missing } })).reuse).toBe(false)
      const expired = arts().map((a) => (a.name === name ? { ...a, expired: true } : a))
      expect(decideReuse(facts({ artifacts: { 9001: expired } })).reuse).toBe(false)
    })
  }

  it('refuses a build number equal to or below the live one', () => {
    expect(decideReuse(facts({ live: { buildNumber: 350 } })).reuse).toBe(false)
    expect(decideReuse(facts({ live: { buildNumber: 351 } })).reuse).toBe(false)
    expect(decideReuse(facts({ live: { buildNumber: 349 } })).reuse).toBe(true)
  })

  it('when the live file is unreadable, needs a build number above every earlier main run', () => {
    expect(decideReuse(facts({ live: null, earlierMainRunNumbers: [347, 344] })).reuse).toBe(true)
    expect(decideReuse(facts({ live: null, earlierMainRunNumbers: [347, 344] })).versionRule).toBe('github')
    expect(decideReuse(facts({ live: null, earlierMainRunNumbers: [350] })).reuse).toBe(false)
    expect(decideReuse(facts({ live: null, earlierMainRunNumbers: [352, 347] })).reuse).toBe(false)
    expect(decideReuse(facts({ live: null, earlierMainRunNumbers: [] })).reuse).toBe(false)
    expect(decideReuse(facts({ live: { buildNumber: '347' } })).versionRule).toBe('github')
  })

  it('refuses when the image or PDF count of the tree is unknown or zero', () => {
    expect(decideReuse(facts({ counts: { images: 0, pdfs: 209 } })).reuse).toBe(false)
    expect(decideReuse(facts({ counts: { images: 2241 } })).reuse).toBe(false)
    expect(decideReuse(facts({ counts: undefined })).reuse).toBe(false)
  })
})

// A fake GitHub API + live site, to run the whole collection the way the workflow does
function fakeFetch({ live = { buildNumber: 347, commit: 'cdba1ba8e9f3' }, failOn = null, mainRuns = [] } = {}) {
  const calls = []
  const tree = (entries, truncated = false) => ({ tree: entries, truncated })
  const routes = {
    [`/git/commits/${MERGE}`]: { tree: { sha: TREE }, parents: [{ sha: MAIN_BEFORE }, { sha: HEAD }] },
    [`/git/commits/${HEAD}`]: { tree: { sha: TREE }, parents: [{ sha: MAIN_BEFORE }] },
    [`/compare/${MAIN_BEFORE}...${HEAD}`]: { behind_by: 0, ahead_by: 1 },
    '/actions/workflows/release-pipeline.yml/runs?head_sha': { workflow_runs: [prRun()] },
    '/actions/workflows/release-pipeline.yml/runs?branch=main': { workflow_runs: mainRuns },
    '/actions/runs/9001/jobs': { jobs: passedJobs() },
    '/actions/runs/9001/artifacts': { artifacts: arts() },
    [`/git/trees/${TREE}`]: tree([{ path: 'public', type: 'tree', sha: 'p'.repeat(40) }]),
    [`/git/trees/${'p'.repeat(40)}`]: tree([
      { path: 'images', type: 'tree', sha: 'i'.repeat(40) },
      { path: 'pdfs', type: 'tree', sha: 'f'.repeat(40) }
    ]),
    [`/git/trees/${'i'.repeat(40)}`]: tree([
      { path: 'a.png', type: 'blob', mode: '100644' },
      { path: 'sub', type: 'tree', mode: '040000' },
      { path: 'sub/b.png', type: 'blob', mode: '100644' },
      { path: 'link.png', type: 'blob', mode: '120000' }
    ]),
    [`/git/trees/${'f'.repeat(40)}`]: tree([{ path: 'x.pdf', type: 'blob', mode: '100644' }])
  }
  const fetchImpl = async (url) => {
    calls.push(url)
    const ok = (body) => ({ ok: true, status: 200, json: async () => body, text: async () => JSON.stringify(body) })
    if (url.startsWith(LIVE_VERSION_URL)) {
      if (live === 'html') return { ok: true, status: 200, text: async () => '<html>challenge</html>' }
      return live ? ok(live) : { ok: false, status: 403, text: async () => '' }
    }
    const p = url.replace('https://api.github.com/repos/' + REPO, '')
    if (failOn && p.startsWith(failOn)) return { ok: false, status: 500, json: async () => ({}) }
    const key = Object.keys(routes).find((k) => p === k || p.startsWith(k + '?') || p.startsWith(k))
    if (!key) return { ok: false, status: 404, json: async () => ({}) }
    return ok(routes[key])
  }
  return { fetchImpl, calls }
}

const ENV = {
  GITHUB_REPOSITORY: REPO,
  GITHUB_SHA: MERGE,
  GITHUB_EVENT_NAME: 'push',
  GITHUB_REF: 'refs/heads/main',
  GITHUB_TOKEN: 'test-token',
  GITHUB_RUN_ID: '123',
  GITHUB_RUN_NUMBER: '352'
}

describe('reuse decision: collecting the facts', () => {
  it('collects everything and reuses, counting files like `find -type f` (no symlinks)', async () => {
    const { fetchImpl } = fakeFetch()
    const r = await run({ env: ENV, fetchImpl })
    expect(r.reasons).toEqual([])
    expect(r.reuse).toBe(true)
    expect(r.facts.counts).toEqual({ images: 2, pdfs: 1 })
    expect(r.facts.live.buildNumber).toBe(347)
  })

  it('falls back to the earlier main runs when the live site blocks the runner', async () => {
    const mainRuns = [
      { run_number: 347, event: 'push', head_repository: { full_name: REPO } },
      { run_number: 352, event: 'push', head_repository: { full_name: REPO } }, // this run
      { run_number: 999, event: 'pull_request', head_repository: { full_name: REPO } }
    ]
    for (const live of [null, 'html']) {
      const { fetchImpl } = fakeFetch({ live, mainRuns })
      const r = await run({ env: ENV, fetchImpl })
      expect(r.facts.earlierMainRunNumbers).toEqual([347])
      expect(r.reuse).toBe(true)
      expect(r.versionRule).toBe('github')
    }
  })

  it('never throws: an API error means the full pipeline', async () => {
    for (const failOn of ['/git/commits', '/compare', '/actions/workflows', '/actions/runs/9001/jobs', '/actions/runs/9001/artifacts', '/git/trees']) {
      const { fetchImpl } = fakeFetch({ failOn })
      const r = await run({ env: ENV, fetchImpl })
      expect(r.reuse, failOn).toBe(false)
      expect(r.reasons.join(' '), failOn).toContain('could not collect the facts')
    }
    const r = await run({ env: ENV, fetchImpl: async () => { throw new Error('network down') } })
    expect(r.reuse).toBe(false)
  })

  it('does nothing outside a push to main', async () => {
    const { fetchImpl, calls } = fakeFetch()
    for (const over of [{ GITHUB_EVENT_NAME: 'pull_request' }, { GITHUB_EVENT_NAME: 'workflow_dispatch' }, { GITHUB_REF: 'refs/heads/feat/x' }]) {
      const r = await run({ env: { ...ENV, ...over }, fetchImpl })
      expect(r.reuse).toBe(false)
    }
    expect(calls).toEqual([])
  })
})

// CI fast plan 4a (30 Dec 2026): Deploy downloads web-dist and the APK with run-id = source_run_id and
// checks the APK with source_run_number + source_head_sha, before any upload. So on reuse every output
// is set (the full 40-hex PR head, not a short SHA), and on "full pipeline" every value is empty.
describe('reuse decision: the step outputs Deploy reads', () => {
  const parse = (lines) => Object.fromEntries(lines.map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]))
  const KEYS = ['reuse', 'source_run_id', 'source_run_number', 'source_head_sha', 'merge_tree', 'public_images', 'public_pdfs']

  it('sets every output on reuse: the source run, its build number and the full PR head commit', async () => {
    const { fetchImpl } = fakeFetch()
    const r = await run({ env: ENV, fetchImpl })
    expect(r.reuse).toBe(true)
    const out = parse(outputLines(r))
    expect(Object.keys(out)).toEqual(KEYS)
    expect(out).toEqual({
      reuse: 'true',
      source_run_id: '9001',
      source_run_number: '350',
      source_head_sha: HEAD,
      merge_tree: TREE,
      public_images: '2',
      public_pdfs: '1'
    })
    expect(out.source_head_sha).toMatch(/^[0-9a-f]{40}$/)
    expect(out.merge_tree).toMatch(/^[0-9a-f]{40}$/)
  })

  it('leaves every value but reuse=false empty on the full pipeline, so Deploy never reads a source run', async () => {
    const cases = [
      await run({ env: ENV, fetchImpl: fakeFetch({ failOn: '/actions/runs/9001/jobs' }).fetchImpl }),
      await run({ env: { ...ENV, GITHUB_EVENT_NAME: 'workflow_dispatch' }, fetchImpl: fakeFetch().fetchImpl }),
      { ...decideReuse(facts({ live: { buildNumber: 350 } })), facts: facts({ live: { buildNumber: 350 } }) },
      null
    ]
    for (const r of cases) {
      expect(r ? r.reuse : false).toBe(false)
      const out = parse(outputLines(r))
      expect(Object.keys(out)).toEqual(KEYS)
      expect(out.reuse).toBe('false')
      for (const k of KEYS.slice(1)) expect(out[k], k).toBe('')
    }
  })
})

// CI fast plan 5 (30 Dec 2026): the release job writes the tree it built from into apk-info.json, and
// the reuse job and Deploy ship a reused APK only if that tree is the merge commit's tree (merge_tree).
// The jq rule in both checks is '.buildNumber == $n and .commit == $c and .tree == $t' (pinned in
// releasePipelineGate.test.mjs); `apkMatches` below is the same rule, to show what it accepts.
describe('reuse decision: the APK is bound to the deployed tree', () => {
  const apkMatches = (info, { n, c, t }) => info.buildNumber === n && info.commit === c && info.tree === t
  const want = { n: 350, c: HEAD.slice(0, 12), t: TREE }
  const meta = (over = {}) => buildApkMetadata({ buildNumber: 350, commit: HEAD, sha256: 'ab', ...over })

  it('writes the full 40-hex tree into apk-info.json (never shortened like the commit)', () => {
    const m = meta({ tree: TREE })
    expect(m.tree).toBe(TREE)
    expect(m.commit).toBe(HEAD.slice(0, 12))
    expect(apkMatches(m, want)).toBe(true)
  })

  it('writes tree: null when the tree is unknown or not a full tree id, which never matches', () => {
    for (const tree of [undefined, null, '', 'local', TREE.slice(0, 12), 'A7'.repeat(20), TREE + '0', 42]) {
      const m = meta({ tree })
      expect(m.tree, String(tree)).toBeNull()
      expect(apkMatches(m, want), String(tree)).toBe(false)
    }
  })

  it('refuses an APK from an old PR run (apk-info.json without a tree) or from another tree', () => {
    const old = { ...meta({ tree: TREE }) }
    delete old.tree
    expect(apkMatches(old, want)).toBe(false)
    expect(apkMatches(meta({ tree: 'd'.repeat(40) }), want)).toBe(false)
  })

  it('refuses to reuse when the merge commit has no 40-hex tree, and then sets no merge_tree', () => {
    for (const tree of [undefined, '', 't'.repeat(40), TREE.slice(0, 39)]) {
      const f = facts({ merge: { sha: MERGE, tree, parents: [MAIN_BEFORE, HEAD] }, prHead: { sha: HEAD, tree } })
      const d = decideReuse(f)
      expect(d.reuse, String(tree)).toBe(false)
      expect(d.reasons.join('\n')).toContain('no 40-hex tree')
      expect(outputLines({ ...d, facts: f })).toContain('merge_tree=')
    }
  })

  it('hands Deploy the tree of the commit being deployed, the one the PR run tested', async () => {
    const { fetchImpl } = fakeFetch()
    const r = await run({ env: ENV, fetchImpl })
    expect(r.reuse).toBe(true)
    expect(r.facts.merge.tree).toBe(TREE)
    expect(r.facts.prHead.tree).toBe(TREE)
    expect(outputLines(r)).toContain(`merge_tree=${TREE}`)
  })
})
