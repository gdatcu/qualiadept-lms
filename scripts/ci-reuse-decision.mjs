#!/usr/bin/env node
/**
 * CI fast plan 3/3 (30 Dec 2026): "test once, ship what was tested".
 *
 * Runs on a push to main (a PR merge). It decides whether Deploy may ship the artifacts that the
 * PR's own pull_request run already built and tested, instead of building and testing the very
 * same tree a second time. Reuse only when ALL of these hold:
 *   1. the pushed commit is a merge commit whose second parent is the PR head, the PR head already
 *      contained main (so the PR run's test merge had the same tree) and the merge tree equals the
 *      PR head tree;
 *   2. the newest pull_request run of this workflow on that PR head, from this repository, passed,
 *      and in its latest attempt every test job passed (Build, the Layer 1, 2 & 4 job, every
 *      Playwright shard, Appium, release + policy check), and so did the PR-only jobs (L-1, 1 Jan
 *      2027: `changes` found code, and the one check for every Playwright shard); the only other jobs
 *      are the ones that never run on a PR, skipped;
 *   3. its web-dist, android-release-apk and android-play-bundle artifacts still exist (the Play
 *      bundle is only uploaded when the signing secrets were there, so the APK has the real key);
 *   4. its build number (the run number, which is the APK versionCode and apk-info buildNumber) is
 *      higher than the live one in /downloads/app/apk-info.json, so the in-app updater keeps working.
 *      If the live file can't be read from the runner, it must be higher than the run number of
 *      every earlier main run instead (a stricter rule: a main run deploys at most its own number).
 * In every other case, including any error, the answer is "full pipeline", exactly as before.
 * This script never fails the job on purpose: a missing fact means "don't reuse".
 * CI fast plan 4a (30 Dec 2026): Deploy downloads the reused site and APK from the source run itself
 * and checks the APK again with source_run_number and source_head_sha, so those outputs (see
 * outputLines) are part of the contract: all of them set on reuse, all of them empty otherwise.
 * CI fast plan 5 (30 Dec 2026): merge_tree (the merge commit's full 40-hex tree) is one of them. Both
 * APK checks (reuse job and Deploy) require the APK's apk-info.json tree to equal it, so a reused APK
 * is provably built from the tree being deployed; a PR run whose apk-info.json has no tree is not reused.
 */
import fs from 'node:fs'
import { pathToFileURL } from 'node:url'

export const WORKFLOW_FILE = 'release-pipeline.yml'
export const WORKFLOW_PATH = `.github/workflows/${WORKFLOW_FILE}`
export const LIVE_VERSION_URL = 'https://qualiadept.eu/downloads/app/apk-info.json'

// Every test job of the pipeline, by its exact name as GitHub shows it (one entry per shard).
// releasePipelineGate.test.mjs fails if this list and the workflow's jobs ever differ.
// CI fast plan 4 (30 Dec 2026): the Build job and the Layer 1, 2 & 4 tests are two jobs now. A PR run
// from before that (one "Static + Build" job) has an unknown job and a missing one, so no reuse.
export const REQUIRED_TEST_JOBS = [
  'Build — Production Site & Mobile Bundle',
  'Layers 1, 2 & 4 — Static, Unit, Security & Dependency Audit',
  'Layers 3 & 4 — Playwright E2E, Offline, A11y & Security (shard 1/2)',
  'Layers 3 & 4 — Playwright E2E, Offline, A11y & Security (shard 2/2)',
  'Layer 5 — Android Debug APK & Appium E2E',
  'Layer 5 — Android Signed Release APK, Play Bundle & Policy Check'
]
// Jobs that run only on a pull_request run (L-1, 1 Jan 2027: every PR reports the required checks).
// They must be there once and have passed: `changes` found code (so no test job was skipped on
// purpose), and the one check for every Playwright shard passed. A source run from before L-1 lacks
// them, so it is not reused. releasePipelineGate.test.mjs pins this list against the workflow too.
export const PR_ONLY_JOBS = ['Changed files (code or docs only)', 'Layers 3 & 4 — Playwright E2E, every shard passed']
// Jobs that never run on a pull_request run: they must be there as skipped, nothing else
export const NOT_RUN_ON_PRS = ["Reuse the PR's tested build? (main only)", 'Deploy Web/PWA & Latest APK to Hostico']
export const REQUIRED_ARTIFACTS = ['web-dist', 'android-release-apk', 'android-play-bundle']

const timeout = (ms) => (typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? AbortSignal.timeout(ms) : undefined)

/**
 * The NEWEST pull_request run of this workflow on the PR head, from this repository, and only if
 * that newest run passed (PR #51 review nit: a newer run on the same commit, e.g. after a reopen,
 * that failed or is still running must not let an older passing run be reused).
 */
export function pickSourceRun(runs, { repo, headSha }) {
  const mine = (runs || []).filter(
    (r) =>
      r &&
      r.event === 'pull_request' &&
      r.head_sha === headSha &&
      r.path === WORKFLOW_PATH &&
      r.head_repository &&
      r.head_repository.full_name === repo
  )
  mine.sort((a, b) => b.run_number - a.run_number || b.id - a.id)
  const newest = mine[0]
  return newest && newest.status === 'completed' && newest.conclusion === 'success' ? newest : null
}

/** Pure decision. Returns { reuse, reasons, run, buildNumber, versionRule }. */
export function decideReuse(f) {
  const reasons = []
  const no = (why) => reasons.push(why)
  const merge = f.merge || {}
  const prHead = f.prHead || null

  // 1. The tree to deploy is exactly the tree the PR run tested
  if (!Array.isArray(merge.parents) || merge.parents.length !== 2) no('the pushed commit is not a merge of a PR (needs exactly 2 parents)')
  else if (!prHead || prHead.sha !== merge.parents[1]) no('PR head not found')
  else {
    if (!merge.tree || merge.tree !== prHead.tree) no('the merge tree differs from the PR head tree')
    if (!f.compare || f.compare.behind_by !== 0) no('the PR head did not contain main when it was merged')
    // CI fast plan 5: the APK checks compare the APK's tree with this one, so it must be a full tree id
    if (!/^[0-9a-f]{40}$/.test(String(merge.tree || ''))) no('the merge commit has no 40-hex tree to bind the APK to')
  }

  // 2. Every test job of that PR run passed
  const run = prHead ? pickSourceRun(f.runs, { repo: f.repo, headSha: prHead.sha }) : null
  if (!run) no('no passing pull_request run of this workflow on the PR head')
  else {
    const jobs = (f.jobs && f.jobs[run.id]) || []
    const mustPass = [...REQUIRED_TEST_JOBS, ...PR_ONLY_JOBS]
    for (const name of mustPass) {
      const kind = REQUIRED_TEST_JOBS.includes(name) ? 'test job' : 'PR-only job'
      const found = jobs.filter((j) => j.name === name)
      if (found.length !== 1) no(`${kind} "${name}": ${found.length} in the source run, need 1`)
      else if (found[0].status !== 'completed' || found[0].conclusion !== 'success') {
        no(`${kind} "${name}" did not pass (${found[0].conclusion || found[0].status})`)
      }
    }
    for (const j of jobs) {
      if (mustPass.includes(j.name)) continue
      if (!NOT_RUN_ON_PRS.includes(j.name)) no(`unexpected job "${j.name}" in the source run`)
      else if (j.conclusion !== 'skipped') no(`job "${j.name}" ran in the source run (${j.conclusion || j.status})`)
    }

    // 3. Its artifacts still exist
    const arts = (f.artifacts && f.artifacts[run.id]) || []
    for (const name of REQUIRED_ARTIFACTS) {
      const a = arts.filter((x) => x.name === name && !x.expired)
      if (a.length !== 1) no(`artifact ${name} missing or expired in the source run`)
    }
  }

  // 4. The build number goes up
  const buildNumber = run ? Number(run.run_number) : null
  let versionRule = null
  if (run) {
    const live = f.live && Number.isInteger(f.live.buildNumber) ? f.live.buildNumber : null
    if (live !== null) {
      versionRule = 'live'
      if (!(buildNumber > live)) no(`build #${buildNumber} is not above the live build #${live}`)
    } else {
      versionRule = 'github'
      const earlier = (f.earlierMainRunNumbers || []).filter(Number.isInteger)
      if (!earlier.length) no('live build number unreadable and no earlier main run to compare with')
      else if (!(buildNumber > Math.max(...earlier))) {
        no(`live build number unreadable, and build #${buildNumber} is not above main run #${Math.max(...earlier)}`)
      }
    }
  }

  // The deploy guard needs the image/PDF counts of the tree being deployed
  for (const kind of ['images', 'pdfs']) {
    const n = f.counts ? f.counts[kind] : undefined
    if (!Number.isInteger(n) || n < 1) no(`public/${kind} count unavailable`)
  }

  return { reuse: reasons.length === 0, reasons, run, buildNumber, versionRule }
}

async function countFiles(api, rootTree, dir) {
  const root = await api(`/git/trees/${rootTree}`)
  const pub = (root.tree || []).find((e) => e.path === 'public' && e.type === 'tree')
  if (!pub) return 0
  const sub = await api(`/git/trees/${pub.sha}`)
  const d = (sub.tree || []).find((e) => e.path === dir && e.type === 'tree')
  if (!d) return 0
  const all = await api(`/git/trees/${d.sha}?recursive=1`)
  if (all.truncated) throw new Error(`tree listing of public/${dir} truncated`)
  // the same files `find public/<dir> -type f` counts in the Build job (no symlinks)
  return (all.tree || []).filter((e) => e.type === 'blob' && e.mode !== '120000').length
}

/** Collects the facts from the GitHub API and the live site, then decides. Never throws. */
export async function run({ env = process.env, fetchImpl = globalThis.fetch } = {}) {
  const repo = env.GITHUB_REPOSITORY
  const sha = env.GITHUB_SHA
  const base = `${env.GITHUB_API_URL || 'https://api.github.com'}/repos/${repo}`
  const headers = {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${env.GITHUB_TOKEN}`,
    'X-GitHub-Api-Version': '2022-11-28'
  }
  const api = async (p) => {
    const r = await fetchImpl(base + p, { headers, signal: timeout(20_000) })
    if (!r.ok) throw new Error(`GET ${p.split('?')[0]} -> ${r.status}`)
    return r.json()
  }
  const facts = { repo }
  try {
    if (env.GITHUB_EVENT_NAME !== 'push' || env.GITHUB_REF !== 'refs/heads/main') {
      return { reuse: false, reasons: ['not a push to main'], facts }
    }
    const m = await api(`/git/commits/${sha}`)
    facts.merge = { sha, tree: m.tree && m.tree.sha, parents: (m.parents || []).map((p) => p.sha) }
    if (facts.merge.parents.length === 2) {
      const [mainBefore, head] = facts.merge.parents
      const h = await api(`/git/commits/${head}`)
      facts.prHead = { sha: head, tree: h.tree && h.tree.sha }
      const c = await api(`/compare/${mainBefore}...${head}?per_page=1`)
      facts.compare = { behind_by: c.behind_by, ahead_by: c.ahead_by }
      const runs = await api(
        `/actions/workflows/${WORKFLOW_FILE}/runs?head_sha=${head}&event=pull_request&per_page=30`
      )
      facts.runs = runs.workflow_runs || []
      const src = pickSourceRun(facts.runs, { repo, headSha: head })
      if (src) {
        const jobs = await api(`/actions/runs/${src.id}/jobs?filter=latest&per_page=100`)
        facts.jobs = { [src.id]: jobs.jobs || [] }
        const arts = await api(`/actions/runs/${src.id}/artifacts?per_page=100`)
        facts.artifacts = { [src.id]: arts.artifacts || [] }
        facts.live = await readLive(fetchImpl, env.GITHUB_RUN_ID)
        if (!facts.live) {
          const mains = await api(`/actions/workflows/${WORKFLOW_FILE}/runs?branch=main&per_page=30`)
          const current = Number(env.GITHUB_RUN_NUMBER)
          facts.earlierMainRunNumbers = (mains.workflow_runs || [])
            .filter((r) => r.event !== 'pull_request' && r.head_repository && r.head_repository.full_name === repo)
            .map((r) => r.run_number)
            .filter((n) => Number.isInteger(n) && n < current)
        }
      }
    }
    facts.counts = {
      images: await countFiles(api, facts.merge.tree, 'images'),
      pdfs: await countFiles(api, facts.merge.tree, 'pdfs')
    }
  } catch (e) {
    return { reuse: false, reasons: [`could not collect the facts: ${(e && e.message) || e}`], facts }
  }
  return { ...decideReuse(facts), facts }
}

async function readLive(fetchImpl, runId) {
  try {
    const r = await fetchImpl(`${LIVE_VERSION_URL}?ci=${runId || Date.now()}`, {
      headers: { 'Cache-Control': 'no-cache', 'User-Agent': 'qualiadept-release-pipeline' },
      signal: timeout(15_000)
    })
    if (!r.ok) return null
    const j = JSON.parse(await r.text())
    return Number.isInteger(j && j.buildNumber) ? { buildNumber: j.buildNumber, commit: j.commit } : null
  } catch {
    return null
  }
}

function write(file, lines) {
  if (file) fs.appendFileSync(file, lines.join('\n') + '\n')
}

/**
 * The step outputs the workflow reads: the reuse job (APK check, confirm) and Deploy (run-id of the
 * downloads, APK check incl. the tree, image/PDF guard). On "full pipeline" every value but reuse is empty.
 */
export function outputLines(res) {
  const f = (res && res.facts) || {}
  const src = (res && res.run) || null
  const ok = !!(res && res.reuse)
  return [
    `reuse=${ok ? 'true' : 'false'}`,
    `source_run_id=${ok ? src.id : ''}`,
    `source_run_number=${ok ? src.run_number : ''}`,
    `source_head_sha=${ok ? f.prHead.sha : ''}`,
    `merge_tree=${ok ? f.merge.tree : ''}`,
    `public_images=${ok ? f.counts.images : ''}`,
    `public_pdfs=${ok ? f.counts.pdfs : ''}`
  ]
}

async function main() {
  const res = await run()
  const f = res.facts || {}
  const src = res.run || null
  write(process.env.GITHUB_OUTPUT, outputLines(res))
  const summary = res.reuse
    ? [
        '### Reusing the tested PR build',
        `Source: PR run #${src.run_number} (${src.html_url}) on ${f.prHead.sha.slice(0, 7)}, tree ${f.merge.tree.slice(0, 12)} identical to ${String(f.merge.sha).slice(0, 7)}; the APK must carry the same tree.`,
        `Every test job passed; build #${src.run_number} is above the ${res.versionRule === 'live' ? `live build #${f.live.buildNumber}` : 'earlier main runs (live file unreadable)'}.`,
        `public/images ${f.counts.images}, public/pdfs ${f.counts.pdfs}.`
      ]
    : ['### Full pipeline', 'Not reusing a PR build:', ...res.reasons.map((r) => `- ${r}`)]
  write(process.env.GITHUB_STEP_SUMMARY, summary)
  console.log(summary.join('\n'))
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((e) => {
    // Still "don't reuse": the outputs stay empty, so the full pipeline runs
    console.log(`::warning::reuse decision failed: ${(e && e.message) || e}`)
  })
}
