#!/usr/bin/env node
/**
 * Parallel FTP deploy of the built site to Hostico (qualiadept.eu), changed files only.
 *
 * It does what SamKirkland/FTP-Deploy-Action v4.3.4 does, with the same sync state file and
 * the same excludes, but over several FTP connections at once and in a safer order:
 *   1. new folders  2. hashed assets (assets/)  3. images, PDFs, other files  4. HTML pages
 *   5. files the new site no longer has  6. folders the new site no longer has
 *   7. the sync state file, written to a temp name, size-checked, then renamed into place
 * A visitor never gets a page that points to a chunk not uploaded yet, and until step 7 the
 * server's state file still describes the previous deploy, so an interrupted run simply runs
 * again (here or in the old action, the release pipeline's fallback) and finishes the job.
 * Every uploaded file is read back (SIZE) before it counts as done. Any failure stops the
 * run before the state file is written.
 *
 * Only explicit FTPS is used (the read-only probe on PR #44 showed Hostico accepts it on 8
 * connections): the password never goes over plain FTP. If FTPS fails, this step fails and
 * the release pipeline falls back to the old action.
 *
 * Modes:
 *   node scripts/ftp-parallel-deploy.mjs --local-dir .vitepress/dist/            deploy
 *   node scripts/ftp-parallel-deploy.mjs --local-dir .vitepress/dist/ --dry-run  diff only, writes nothing
 *   node scripts/ftp-parallel-deploy.mjs --probe                                 read-only connection probe
 *   --compare-local-state <file>  (dry run) the file list must equal this one (the old action's)
 *
 * Env: FTP_SERVER, FTP_USERNAME, FTP_PASSWORD; FTP_EXCLUDE (one pattern per line, required);
 *      FTP_CONNECTIONS (default 4, 1-8).
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { Readable } from 'node:stream'
import { pathToFileURL } from 'node:url'
import { Client } from 'basic-ftp'
import {
  STATE_NAME,
  listLocalFiles,
  parseServerState,
  filterServerState,
  hashDiff,
  planSync,
  serializeState,
  compareStates,
  recommendConnections,
  formatBytes
} from './ftpSyncState.mjs'

const SERVER_DIR = '/' // same as the release pipeline's `server-dir: /`
export const STATE_TMP = `${STATE_NAME}.tmp`
const TIMEOUT_MS = 120_000 // same as the action's `timeout: 120000`
const ATTEMPTS = 3
const PROBE_LEVELS = [2, 4, 6, 8]

function parseArgs(argv) {
  const opts = { localDir: '.vitepress/dist/', dryRun: false, probe: false, compare: null }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--dry-run') opts.dryRun = true
    else if (a === '--probe') opts.probe = true
    else if (a === '--local-dir') opts.localDir = argv[++i]
    else if (a === '--compare-local-state') opts.compare = argv[++i]
    else throw new Error(`Unknown argument: ${a}`)
  }
  if (!opts.localDir || !opts.localDir.endsWith('/')) throw new Error('--local-dir must end with / (as the action requires)')
  return opts
}

const log = (...a) => console.log(...a)
const warn = (msg) => console.log(`::warning::${msg}`)
const elapsed = (t0) => `${((Date.now() - t0) / 1000).toFixed(1)} s`
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const remote = (name) => SERVER_DIR + name

function ftpConfig() {
  const { FTP_SERVER, FTP_USERNAME, FTP_PASSWORD } = process.env
  if (!FTP_SERVER || !FTP_USERNAME || !FTP_PASSWORD) throw new Error('Missing FTP_SERVER, FTP_USERNAME or FTP_PASSWORD')
  return { host: FTP_SERVER, user: FTP_USERNAME, password: FTP_PASSWORD, port: 21 }
}

function excludesFromEnv() {
  const list = (process.env.FTP_EXCLUDE || '').split('\n').map((l) => l.trim()).filter(Boolean)
  if (list.length === 0) throw new Error('FTP_EXCLUDE is empty: refusing to deploy without the excludes (downloads/app/** must stay untouched)')
  return list
}

// Explicit FTPS only. The certificate is not checked against the host name (same as
// scripts/deploy-apk-hostico.mjs and the action's default `security: loose`): Hostico's shared
// FTP certificate may not name FTP_SERVER. The probe reports whether a strict check would pass.
async function connect(cfg, { strict = false } = {}) {
  const client = new Client(TIMEOUT_MS)
  client.ftp.verbose = false
  try {
    await client.access({ ...cfg, secure: true, secureOptions: { rejectUnauthorized: strict } })
    return client
  } catch (err) {
    client.close()
    throw err
  }
}

async function connectWithRetry(cfg) {
  let lastErr
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    try {
      return await connect(cfg)
    } catch (err) {
      lastErr = err
      if (attempt < ATTEMPTS) {
        warn(`FTPS connection failed (${err.message}), attempt ${attempt}/${ATTEMPTS}, retrying`)
        await sleep(attempt * 5000)
      }
    }
  }
  throw new Error(`FTPS connection failed after ${ATTEMPTS} attempts: ${lastErr && lastErr.message}`)
}

async function readServerState(client) {
  const tmp = path.join(os.tmpdir(), `ftp-sync-state-${process.pid}-${Date.now()}.json`)
  try {
    await client.downloadTo(tmp, remote(STATE_NAME))
  } catch (err) {
    fs.rmSync(tmp, { force: true })
    // 550 = no such file: a first deploy, exactly like the action. Any other error fails the run.
    if (err && err.code === 550) return { state: null, text: null }
    throw err
  }
  const text = fs.readFileSync(tmp, 'utf8')
  fs.rmSync(tmp, { force: true })
  return { state: parseServerState(text), text }
}

// A worker owns one FTP connection; on an error it reconnects and retries the same item.
export class Worker {
  constructor(id, { client = null, reconnect, retryDelayMs = 3000, attempts = ATTEMPTS } = {}) {
    Object.assign(this, { id, client, reconnect, retryDelayMs, attempts })
  }
  async ensure() {
    if (!this.client || this.client.closed) this.client = await this.reconnect()
    return this.client
  }
  async run(label, fn) {
    let lastErr
    for (let attempt = 1; attempt <= this.attempts; attempt++) {
      try {
        return await fn(await this.ensure())
      } catch (err) {
        lastErr = err
        if (this.client) this.client.close()
        this.client = null
        if (attempt < this.attempts) {
          warn(`[conn ${this.id}] ${label}: ${err.message} (attempt ${attempt}/${this.attempts}), retrying`)
          await sleep(attempt * this.retryDelayMs)
        }
      }
    }
    throw new Error(`${label} failed after ${this.attempts} attempts: ${lastErr && lastErr.message}`)
  }
  close() {
    if (this.client) this.client.close()
    this.client = null
  }
}

async function openWorkers(cfg, wanted) {
  const reconnect = () => connect(cfg)
  const workers = [new Worker(1, { client: await connectWithRetry(cfg), reconnect })]
  for (let id = 2; id <= wanted; id++) {
    try {
      workers.push(new Worker(id, { client: await connect(cfg), reconnect }))
    } catch (err) {
      warn(`Connection ${id}/${wanted} refused (${err.message}): continuing with ${workers.length}`)
      break
    }
  }
  return workers
}

// Each connection takes the next item until none is left. After a failure no connection starts
// a new item; the ones in flight finish, then the first error is thrown.
export async function parallel(workers, items, fn) {
  let next = 0
  let failed = false
  const results = await Promise.allSettled(
    workers.map(async (w) => {
      while (!failed && next < items.length) {
        const item = items[next++]
        try {
          await fn(w, item)
        } catch (err) {
          failed = true
          throw err
        }
      }
    })
  )
  const firstError = results.find((r) => r.status === 'rejected')
  if (firstError) throw firstError.reason
}

const isMissing = (err) => err && err.code === 550

/**
 * Carries out a plan from planSync on the server. Throws on the first failure, and in that
 * case the state file is never written, so the next run (or the old action) redoes the diff.
 */
export async function executePlan(workers, plan, { localDir, stateText, log: say = log } = {}) {
  const lead = workers[0]
  const stats = { uploaded: 0, bytes: 0, deletedFiles: 0, deletedFolders: 0 }

  for (const folder of plan.createFolders) {
    await lead.run(`create folder ${folder}`, async (c) => {
      await c.ensureDir(remote(folder))
      await c.cd(SERVER_DIR)
    })
  }

  for (const phase of plan.phases) {
    const t0 = Date.now()
    await parallel(workers, phase.files, (w, rec) =>
      w.run(`upload ${rec.name}`, async (c) => {
        await c.uploadFrom(path.join(localDir, rec.name), remote(rec.name))
        const size = await c.size(remote(rec.name))
        if (size !== rec.size) throw new Error(`read-back size ${size}, expected ${rec.size}`)
        stats.uploaded++
        stats.bytes += rec.size
      })
    )
    say(`Phase ${phase.id} (${phase.label}): ${phase.files.length} files in ${elapsed(t0)}`)
  }

  await parallel(workers, plan.deleteFiles, (w, name) =>
    w.run(`delete ${name}`, async (c) => {
      try {
        await c.remove(remote(name))
      } catch (err) {
        if (!isMissing(err)) throw err
        say(`  already gone: ${name}`)
      }
      stats.deletedFiles++
    })
  )

  // Folders the new site no longer has (recursive, as the action does), BEFORE the state file:
  // whatever they still hold is then gone or the run fails and is redone.
  for (const folder of plan.deleteFolders) {
    await lead.run(`delete folder ${folder}`, async (c) => {
      try {
        await c.removeDir(remote(folder))
      } catch (err) {
        if (!isMissing(err)) throw err
        say(`  already gone: ${folder}/`)
      }
      await c.cd(SERVER_DIR)
      stats.deletedFolders++
    })
  }

  // The state file last, atomically: a temp file, size-checked, then renamed over the old one,
  // so neither this script nor the old action can ever read a half-written state file.
  const bytes = Buffer.byteLength(stateText, 'utf8')
  await lead.run('write the sync state file', async (c) => {
    await c.uploadFrom(Readable.from([Buffer.from(stateText, 'utf8')]), remote(STATE_TMP))
    const size = await c.size(remote(STATE_TMP))
    if (size !== bytes) throw new Error(`read-back size ${size}, expected ${bytes}`)
    try {
      await c.rename(remote(STATE_TMP), remote(STATE_NAME))
    } catch (err) {
      // Some servers refuse to rename over an existing file: remove it, then rename. A crash in
      // between leaves no state file, which only means a full upload next time (never a wrong diff).
      try {
        await c.remove(remote(STATE_NAME))
      } catch (rmErr) {
        if (!isMissing(rmErr)) throw rmErr
      }
      await c.rename(remote(STATE_TMP), remote(STATE_NAME))
    }
    const final = await c.size(remote(STATE_NAME))
    if (final !== bytes) throw new Error(`state file size ${final} after rename, expected ${bytes}`)
  })
  return stats
}

function summary(lines) {
  const file = process.env.GITHUB_STEP_SUMMARY
  if (file) fs.appendFileSync(file, lines.join('\n') + '\n')
}

function describeDiff(diff, plan) {
  const total = diff.delete.length + diff.upload.length + diff.replace.length
  log('----------------------------------------------------------------')
  log(`Making changes to ${total} files/folders to sync server state`)
  log(`Uploading: ${formatBytes(diff.sizeUpload)} -- Deleting: ${formatBytes(diff.sizeDelete)} -- Replacing: ${formatBytes(diff.sizeReplace)}`)
  log(`  new: ${diff.upload.filter((r) => r.type === 'file').length} files + ${plan.createFolders.length} folders, changed: ${diff.replace.length} files, same: ${diff.same.length} files`)
  log(`  delete: ${plan.deleteFiles.length} files, ${plan.deleteFolders.length} folders`)
  for (const p of plan.phases) {
    log(`  phase ${p.id} ${p.label}: ${p.files.length} files, ${formatBytes(p.files.reduce((s, r) => s + r.size, 0))}`)
  }
  const changed = [...diff.upload, ...diff.replace].filter((r) => r.type === 'file')
  const byTop = new Map()
  for (const r of changed) {
    const top = r.name.includes('/') ? r.name.split('/')[0] + '/' : '(root)'
    const ext = path.extname(r.name) || '(none)'
    const k = `${top} ${ext}`
    const v = byTop.get(k) || { n: 0, size: 0 }
    v.n++
    v.size += r.size
    byTop.set(k, v)
  }
  log('  changed files by folder and type (largest first):')
  for (const [k, v] of [...byTop].sort((a, b) => b[1].size - a[1].size).slice(0, 25)) log(`    ${k}: ${v.n} files, ${formatBytes(v.size)}`)
  log('  largest changed files:')
  for (const r of [...changed].sort((a, b) => b.size - a.size).slice(0, 20)) log(`    ${formatBytes(r.size).padStart(9)}  ${r.name}`)
  log('----------------------------------------------------------------')
  return total
}

async function probe(cfg, excludes) {
  log('Read-only FTP probe: opens N FTPS connections at once, each runs PWD + LIST /, then closes. Nothing is written.')
  const levels = []
  for (const n of PROBE_LEVELS) {
    const t0 = Date.now()
    const results = await Promise.allSettled(
      Array.from({ length: n }, async () => {
        const client = await connect(cfg)
        try {
          await client.pwd()
          return (await client.list(SERVER_DIR)).length
        } finally {
          client.close()
        }
      })
    )
    const ok = results.filter((r) => r.status === 'fulfilled').length
    const errors = [...new Set(results.filter((r) => r.status === 'rejected').map((r) => `${r.reason && r.reason.code ? r.reason.code + ' ' : ''}${r.reason && r.reason.message}`))]
    levels.push({ requested: n, ok, ms: Date.now() - t0, errors })
    log(`  ${n} connections: ${ok}/${n} ok in ${elapsed(t0)}${errors.length ? ` -- ${errors.join(' | ')}` : ''} (ftps)`)
    if (ok < n) break
    await sleep(2000)
  }
  const recommended = recommendConnections(levels)
  log(`Highest level that fully worked: ${Math.max(0, ...levels.filter((l) => l.ok === l.requested).map((l) => l.requested))}. Recommended FTP_CONNECTIONS: ${recommended}`)

  // Would a strict certificate check (host name + chain) pass? Report only, nothing changes.
  try {
    const strict = await connect(cfg, { strict: true })
    strict.close()
    log('Strict TLS certificate check for FTP_SERVER: passes (rejectUnauthorized could be turned on)')
  } catch (err) {
    log(`Strict TLS certificate check for FTP_SERVER: fails (${err && err.code ? err.code : 'error'}), so it stays off`)
  }

  // Read the real server state file to confirm its format (download only)
  const client = await connectWithRetry(cfg)
  try {
    const { state, text } = await readServerState(client)
    if (!state) {
      warn('No sync state file on the server: the next deploy would upload every file')
    } else {
      const folders = state.data.filter((r) => r.type === 'folder')
      const files = state.data.filter((r) => r.type === 'file')
      const filtered = filterServerState(state, excludes)
      log('Server sync state file:')
      log(`  ${text.length} bytes, version ${state.version}, generated ${new Date(state.generatedTime).toISOString()}, indent 4: ${text.startsWith('{\n    "description"')}`)
      log(`  records: ${state.data.length} (${folders.length} folders, ${files.length} files); after excludes: ${filtered.data.length}`)
      log(`  folder names with a trailing slash: ${folders.filter((r) => r.name.endsWith('/')).length}; names starting with /: ${state.data.filter((r) => r.name.startsWith('/')).length}`)
      log(`  record for the state file itself: ${state.data.some((r) => r.name === STATE_NAME)}; hash lengths: ${[...new Set(files.map((r) => r.hash.length))].join(',')}; folder records with a size key: ${folders.filter((r) => 'size' in r).length}`)
    }
  } finally {
    client.close()
  }
  summary([`### FTP probe (read-only)`, '', '| connections | ok | time |', '|---|---|---|', ...levels.map((l) => `| ${l.requested} | ${l.ok} | ${(l.ms / 1000).toFixed(1)} s |`), '', `FTPS, recommended FTP_CONNECTIONS = ${recommended}`])
}

async function main() {
  const opts = parseArgs(process.argv.slice(2))
  const cfg = ftpConfig()
  const excludes = excludesFromEnv()
  if (opts.probe) return probe(cfg, excludes)

  const wanted = Math.max(1, Math.min(8, Number.parseInt(process.env.FTP_CONNECTIONS || '4', 10) || 4))
  const tStart = Date.now()

  const tHash = Date.now()
  const { state: localState, warnings } = listLocalFiles(opts.localDir, excludes)
  warnings.forEach(warn)
  log(`Local files: ${localState.data.length} records, hashed in ${elapsed(tHash)}`)

  if (opts.compare) {
    const theirs = JSON.parse(fs.readFileSync(opts.compare, 'utf8'))
    const cmp = compareStates(localState, theirs)
    log(`Compared with ${opts.compare}: ours ${cmp.countA} records, theirs ${cmp.countB}, identical: ${cmp.equal}`)
    if (!cmp.equal) {
      for (const r of cmp.onlyA.slice(0, 15)) log(`  only ours:   ${JSON.stringify(r)}`)
      for (const r of cmp.onlyB.slice(0, 15)) log(`  only theirs: ${JSON.stringify(r)}`)
      throw new Error('The file list differs from the FTP-Deploy-Action file list')
    }
  }

  const tConnect = Date.now()
  const workers = await openWorkers(cfg, opts.dryRun ? 1 : wanted)
  const lead = workers[0]
  log(`Connected (ftps): ${workers.length} connection(s) in ${elapsed(tConnect)}`)

  try {
    const { state: rawServer } = await lead.run('read the server sync state', (c) => readServerState(c))
    if (!rawServer) warn('No sync state file on the server: every file will be uploaded (same as the action on a first deploy)')
    const serverState = filterServerState(rawServer || { data: [] }, excludes)
    if (rawServer) log(`Server files: ${serverState.data.length} records (last deploy ${new Date(rawServer.generatedTime).toISOString()})`)

    const diff = hashDiff(localState, serverState)
    const plan = planSync(diff, localState, { excludes })
    const total = describeDiff(diff, plan)

    if (opts.dryRun) {
      log('Dry run: nothing was uploaded, deleted or written on the server.')
      summary([`### FTP deploy dry run`, '', `${total} changes: ${diff.upload.length} new, ${diff.replace.length} changed, ${diff.delete.length} to delete; upload ${formatBytes(diff.sizeUpload + diff.sizeReplace)}`, ...plan.phases.map((p) => `- phase ${p.id} ${p.label}: ${p.files.length} files`)])
      return
    }

    const tUpload = Date.now()
    const stats = await executePlan(workers, plan, { localDir: opts.localDir, stateText: serializeState(localState) })
    const uploadSecs = (Date.now() - tUpload) / 1000
    log(`Sync state saved to ${remote(STATE_NAME)} (${localState.data.length} records)`)
    log('----------------------------------------------------------------')
    log(`Uploaded ${stats.uploaded} files (${formatBytes(stats.bytes)}) over ${workers.length} connections in ${uploadSecs.toFixed(1)} s (${formatBytes(Math.round(stats.bytes / Math.max(uploadSecs, 0.001)))}/s); deleted ${stats.deletedFiles} files, ${stats.deletedFolders} folders`)
    log(`Total time: ${elapsed(tStart)}`)
    summary([`### FTP deploy (parallel)`, '', `${stats.uploaded} files uploaded (${formatBytes(stats.bytes)}), ${stats.deletedFiles} files + ${stats.deletedFolders} folders deleted, ${workers.length} FTPS connections, ${uploadSecs.toFixed(0)} s upload, ${elapsed(tStart)} total`])
  } finally {
    workers.forEach((w) => w.close())
  }
}

// Run only as a script (the unit tests import executePlan without connecting anywhere)
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((err) => {
    console.log(`::error::Parallel FTP deploy failed: ${err && err.message}`)
    process.exit(1)
  })
}
