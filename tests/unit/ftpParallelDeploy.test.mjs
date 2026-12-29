// @vitest-environment node
// CI speed-up part 2 (29 Dec 2026, review of PR #44): runs the real executePlan of
// scripts/ftp-parallel-deploy.mjs against a fake FTP client (no network). It must upload in
// the safe order, read every file back, delete before the state file, write the state file
// last through a temp name + rename, and never write it when anything failed.
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { executePlan, parallel, Worker, STATE_TMP } from '../../scripts/ftp-parallel-deploy.mjs'
import { STATE_NAME, hashDiff, planSync, makeState, serializeState, listLocalFiles } from '../../scripts/ftpSyncState.mjs'

const EXCLUDES = ['**/.git*', '**/.git*/**', '**/node_modules/**', 'downloads/app/**']

class FakeFtp {
  constructor(server, { wrongSizeFor = null, failRemove = null, renameOverExisting = true } = {}) {
    Object.assign(this, { server, wrongSizeFor, failRemove, renameOverExisting, closed: false })
  }
  log(op) { this.server.ops.push(op) }
  async ensureDir(p) { this.log(`mkdir ${p}`) }
  async cd() {}
  async uploadFrom(src, p) {
    let size
    if (typeof src === 'string') size = fs.statSync(src).size
    else { size = 0; for await (const chunk of src) size += chunk.length }
    this.server.files.set(p, size)
    this.log(`put ${p}`)
  }
  async size(p) {
    if (!this.server.files.has(p)) throw Object.assign(new Error('not found'), { code: 550 })
    return p === this.wrongSizeFor ? this.server.files.get(p) - 1 : this.server.files.get(p)
  }
  async remove(p) {
    if (p === this.failRemove) throw Object.assign(new Error('permission denied'), { code: 553 })
    if (!this.server.files.delete(p)) throw Object.assign(new Error('not found'), { code: 550 })
    this.log(`rm ${p}`)
  }
  async removeDir(p) {
    for (const k of [...this.server.files.keys()]) if (k.startsWith(`${p}/`)) this.server.files.delete(k)
    this.log(`rmdir ${p}`)
  }
  async rename(a, b) {
    if (!this.renameOverExisting && this.server.files.has(b)) throw Object.assign(new Error('exists'), { code: 553 })
    this.server.files.set(b, this.server.files.get(a))
    this.server.files.delete(a)
    this.log(`mv ${a} ${b}`)
  }
  close() { this.closed = true }
}

let dir
beforeAll(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ftp-exec-')) + '/'
  const put = (p, c) => {
    fs.mkdirSync(path.dirname(path.join(dir, p)), { recursive: true })
    fs.writeFileSync(path.join(dir, p), c)
  }
  put('assets/app.NEW.js', 'console.log("new")')
  put('images/logo.png', 'png-bytes')
  put('index.html', '<script src="/assets/app.NEW.js"></script>')
  put('ro/index.html', '<h1>RO</h1>')
})
afterAll(() => fs.rmSync(dir, { recursive: true, force: true }))

function scenario(opts = {}, nWorkers = 3) {
  const { state: local } = listLocalFiles(dir, EXCLUDES)
  const serverState = makeState([
    { type: 'folder', name: 'assets' },
    { type: 'file', name: 'assets/app.OLD.js', size: 5, hash: 'old' },
    { type: 'file', name: 'index.html', size: 3, hash: 'old' },
    { type: 'folder', name: 'old-course' },
    { type: 'file', name: 'old-course/x.html', size: 4, hash: 'x' }
  ])
  const server = { files: new Map([['/assets/app.OLD.js', 5], ['/index.html', 3], ['/old-course/x.html', 4], ['/downloads/app/qualiadept-lms-latest.apk', 9], [`/${STATE_NAME}`, 7]]), ops: [] }
  const plan = planSync(hashDiff(local, serverState), local, { excludes: EXCLUDES })
  const fake = () => new FakeFtp(server, opts)
  const workers = Array.from({ length: nWorkers }, (_, i) => new Worker(i + 1, { client: fake(), reconnect: async () => fake(), retryDelayMs: 0 }))
  return { local, server, plan, workers, stateText: serializeState(local) }
}

const quiet = () => {}

describe('executePlan against a fake FTP server', () => {
  it('uploads assets, then other files, then pages; deletes; then swaps in the state file', async () => {
    const { server, plan, workers, stateText } = scenario()
    const stats = await executePlan(workers, plan, { localDir: dir, stateText, log: quiet })
    const at = (op) => server.ops.indexOf(op)
    expect(stats).toEqual({ uploaded: 4, bytes: expect.any(Number), deletedFiles: 1, deletedFolders: 1 })
    expect(at('put /assets/app.NEW.js')).toBeLessThan(at('put /images/logo.png'))
    expect(at('put /images/logo.png')).toBeLessThan(at('put /index.html'))
    expect(at('put /images/logo.png')).toBeLessThan(at('put /ro/index.html'))
    const lastPage = Math.max(at('put /index.html'), at('put /ro/index.html'))
    expect(at('rm /assets/app.OLD.js')).toBeGreaterThan(lastPage)
    expect(at('rmdir /old-course')).toBeGreaterThan(at('rm /assets/app.OLD.js'))
    expect(at(`put /${STATE_TMP}`)).toBeGreaterThan(at('rmdir /old-course'))
    expect(server.ops[server.ops.length - 1]).toBe(`mv /${STATE_TMP} /${STATE_NAME}`)
    expect(server.files.get(`/${STATE_NAME}`)).toBe(Buffer.byteLength(stateText))
    expect(server.files.has(`/${STATE_TMP}`)).toBe(false)
    // the APK folder is never touched
    expect(server.files.get('/downloads/app/qualiadept-lms-latest.apk')).toBe(9)
    expect(server.ops.some((o) => o.includes('downloads/app'))).toBe(false)
  })

  it('a file whose read-back size is wrong fails the run and the old state file stays', async () => {
    const { server, plan, workers, stateText } = scenario({ wrongSizeFor: '/images/logo.png' })
    await expect(executePlan(workers, plan, { localDir: dir, stateText, log: quiet })).rejects.toThrow(/upload images\/logo\.png failed after 3 attempts: read-back size/)
    expect(server.files.get(`/${STATE_NAME}`)).toBe(7)
    expect(server.ops.some((o) => o.includes(STATE_TMP))).toBe(false)
    // phase 3 (pages) never started, so no page points to anything missing
    expect(server.ops.some((o) => o.endsWith('.html'))).toBe(false)
  })

  it('a failed delete fails the run before the state file is written', async () => {
    const { server, plan, workers, stateText } = scenario({ failRemove: '/assets/app.OLD.js' })
    await expect(executePlan(workers, plan, { localDir: dir, stateText, log: quiet })).rejects.toThrow(/delete assets\/app\.OLD\.js/)
    expect(server.files.get(`/${STATE_NAME}`)).toBe(7)
    expect(server.ops.some((o) => o.includes('rmdir'))).toBe(false)
  })

  it('works on a server that refuses to rename over an existing file', async () => {
    const { server, plan, workers, stateText } = scenario({ renameOverExisting: false })
    await executePlan(workers, plan, { localDir: dir, stateText, log: quiet })
    expect(server.files.get(`/${STATE_NAME}`)).toBe(Buffer.byteLength(stateText))
    expect(server.files.has(`/${STATE_TMP}`)).toBe(false)
  })

  it('a file already gone from the server (550) is not an error', async () => {
    const { server, plan, workers, stateText } = scenario()
    server.files.delete('/assets/app.OLD.js')
    await executePlan(workers, plan, { localDir: dir, stateText, log: quiet })
    expect(server.files.get(`/${STATE_NAME}`)).toBe(Buffer.byteLength(stateText))
  })
})

describe('parallel() and Worker.run', () => {
  it('stops handing out work after the first failure and throws it', async () => {
    const done = []
    const workers = [1, 2].map((id) => ({ id }))
    await expect(parallel(workers, [1, 2, 3, 4, 5, 6, 7, 8], async (w, n) => {
      if (n === 2) throw new Error('boom 2')
      await new Promise((r) => setTimeout(r, 1))
      done.push(n)
    })).rejects.toThrow('boom 2')
    expect(done.length).toBeLessThan(7)
  })

  it('reconnects and retries a failed item, then gives up after 3 attempts', async () => {
    let connects = 0
    let calls = 0
    const w = new Worker(1, { reconnect: async () => { connects++; return { close() {}, closed: false } }, retryDelayMs: 0 })
    await expect(w.run('x', async () => { calls++; throw new Error('timeout') })).rejects.toThrow('x failed after 3 attempts: timeout')
    expect(calls).toBe(3)
    expect(connects).toBe(3)
    let n = 0
    expect(await w.run('y', async () => (++n < 2 ? Promise.reject(new Error('once')) : 'ok'))).toBe('ok')
  })
})
