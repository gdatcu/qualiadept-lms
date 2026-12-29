// @vitest-environment node
// CI speed-up part 2 (29 Dec 2026): scripts/ftpSyncState.mjs must keep the exact sync-state
// format and diff rules of SamKirkland/FTP-Deploy-Action v4.3.4 (@samkirkland/ftp-deploy 1.2.3),
// so the old action stays a working fallback. Cases ported from the library's own tests
// (src/main.test.ts: HashDiff, getLocalFiles excludes) plus the rules this uploader adds.
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import crypto from 'node:crypto'
import {
  STATE_NAME,
  SYNC_FILE_VERSION,
  compileExcludes,
  matchesExclude,
  listLocalFiles,
  serializeState,
  parseServerState,
  filterServerState,
  hashDiff,
  planSync,
  phaseOf,
  literalPrefix,
  compareStates,
  recommendConnections,
  makeState
} from '../../scripts/ftpSyncState.mjs'

const OUR_EXCLUDES = ['**/.git*', '**/.git*/**', '**/node_modules/**', 'downloads/app/**']
const LIBRARY_DEFAULTS = ['**/.git*', '**/.git*/**', '**/node_modules/**']
const keep = (patterns, p, isDir = false) => !matchesExclude(p, isDir, compileExcludes(patterns))

describe('excludes behave like multimatch(path, exclude, { matchBase: true, dot: true })', () => {
  it('library case: exclude node_modules', () => {
    expect(keep(LIBRARY_DEFAULTS, 'test/sam')).toBe(true)
    expect(keep(LIBRARY_DEFAULTS, 'node_modules', true)).toBe(false)
    expect(keep(LIBRARY_DEFAULTS, 'node_modules/test.js')).toBe(false)
    expect(keep(LIBRARY_DEFAULTS, 'node_modules/@samkirkland', true)).toBe(false)
  })

  it('library case: exclude .git files', () => {
    for (const [p, dir] of [['.git', true], ['.gitattributes'], ['.gitignore'], ['.git/config'], ['.github', true], ['.github/workflows/main.yml'], ['test/.git/workflows/main.yml']]) {
      expect(keep(LIBRARY_DEFAULTS, p, !!dir), p).toBe(false)
    }
  })

  it('library cases: *.js (matchBase), **/folder/**, test/folder/**', () => {
    expect(keep(['*.js'], 'test/test.js')).toBe(false)
    expect(keep(['*.js'], 'test/folder', true)).toBe(true)
    expect(keep(['**/folder/**'], 'test/test.js')).toBe(true)
    expect(keep(['**/folder/**'], 'test/folder', true)).toBe(false)
    expect(keep(['test/folder/**'], 'test/folder', true)).toBe(false)
    expect(keep(['test/folder/**'], 'test/folder/newfile.js')).toBe(false)
  })

  it('downloads/app/** (the APK folder) is never touched, its neighbours are', () => {
    expect(keep(OUR_EXCLUDES, 'downloads/app', true)).toBe(false)
    expect(keep(OUR_EXCLUDES, 'downloads/app/qualiadept-lms-latest.apk')).toBe(false)
    expect(keep(OUR_EXCLUDES, 'downloads/app/apk-info.json')).toBe(false)
    expect(keep(OUR_EXCLUDES, 'downloads', true)).toBe(true)
    expect(keep(OUR_EXCLUDES, 'downloads/apps.html')).toBe(true)
    expect(keep(OUR_EXCLUDES, 'downloads/application/x.zip')).toBe(true)
    expect(keep(OUR_EXCLUDES, 'ro/downloads/app/x.html')).toBe(true)
    expect(keep(OUR_EXCLUDES, '.htaccess')).toBe(true)
    expect(keep(OUR_EXCLUDES, 'images/x.git.png')).toBe(true)
  })

  it('refuses glob features it does not implement instead of guessing', () => {
    for (const p of ['{a,b}/**', '!downloads/**', 'a/[ab].js', '', '#x']) expect(() => compileExcludes([p]), p).toThrow()
  })
})

describe('local file list = getLocalFiles', () => {
  let dir
  beforeAll(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ftp-sync-')) + '/'
    const put = (p, c) => {
      fs.mkdirSync(path.dirname(path.join(dir, p)), { recursive: true })
      fs.writeFileSync(path.join(dir, p), c)
    }
    put('index.html', '<h1>QualiAdept</h1>')
    put('assets/app.B1x2.js', 'console.log(1)')
    put('.htaccess', 'Header set X-Frame-Options "DENY"')
    put('downloads/app/qualiadept-lms-latest.apk', 'apk')
    put('downloads/notes.zip', 'zip')
    put('.github/workflows/x.yml', 'y')
    put('ro/index.html', 'ro')
    put(STATE_NAME, '{}')
    fs.mkdirSync(path.join(dir, 'empty'))
  })
  afterAll(() => fs.rmSync(dir, { recursive: true, force: true }))

  it('lists files and folders with "/" names, sizes and sha256, minus excludes and the state file', () => {
    const { state } = listLocalFiles(dir, OUR_EXCLUDES, { now: 1 })
    const names = state.data.map((r) => `${r.type}:${r.name}`).sort()
    expect(names).toEqual([
      'file:.htaccess', 'file:assets/app.B1x2.js', 'file:downloads/notes.zip', 'file:index.html', 'file:ro/index.html',
      'folder:assets', 'folder:downloads', 'folder:empty', 'folder:ro'
    ])
    const index = state.data.find((r) => r.name === 'index.html')
    expect(index.size).toBe(Buffer.byteLength('<h1>QualiAdept</h1>'))
    expect(index.hash).toBe(crypto.createHash('sha256').update('<h1>QualiAdept</h1>').digest('hex'))
    expect(state.data.find((r) => r.name === 'assets')).toEqual({ type: 'folder', name: 'assets', size: undefined })
  })

  it('serializes like createLocalState: 4-space JSON, folders without size, version 1.0.0', () => {
    const text = serializeState(makeState([{ type: 'folder', name: 'assets', size: undefined }, { type: 'file', name: 'a.html', size: 2, hash: 'ab' }], 5))
    const parsed = JSON.parse(text)
    expect(Object.keys(parsed)).toEqual(['description', 'version', 'generatedTime', 'data'])
    expect(parsed.version).toBe(SYNC_FILE_VERSION)
    expect(parsed.description).toMatch(/^DO NOT DELETE THIS FILE\./)
    expect(text).toContain('\n    "data": [\n        {\n            "type": "folder",\n            "name": "assets"\n        },')
    expect(text).not.toContain('undefined')
  })
})

describe('diff = HashDiff.getDiffs', () => {
  const tenFiles = Array.from({ length: 10 }, (_, i) => ({ type: 'file', name: `folder/file${i}.txt`, size: 1000, hash: `h${i}` }))
  const empty = { data: [] }
  const minimal = { data: tenFiles }
  const extra = { data: [...tenFiles, { type: 'file', name: 'zzzz', size: 1000, hash: 'hash' }] }

  it('library cases: empty/minimal clients and servers', () => {
    let d = hashDiff(empty, empty)
    expect([d.upload.length, d.delete.length, d.replace.length, d.sizeUpload, d.sizeDelete, d.sizeReplace]).toEqual([0, 0, 0, 0, 0, 0])
    d = hashDiff(minimal, empty)
    expect([d.upload.length, d.delete.length, d.replace.length, d.sizeUpload]).toEqual([10, 0, 0, 10000])
    d = hashDiff(empty, minimal)
    expect([d.upload.length, d.delete.length, d.replace.length, d.sizeDelete]).toEqual([0, 10, 0, 10000])
    d = hashDiff(minimal, minimal)
    expect([d.upload.length, d.delete.length, d.replace.length, d.same.length]).toEqual([0, 0, 0, 10])
    d = hashDiff(extra, minimal)
    expect([d.upload.length, d.delete.length, d.sizeUpload]).toEqual([1, 0, 1000])
    d = hashDiff(minimal, extra)
    expect([d.upload.length, d.delete.length, d.sizeDelete]).toEqual([0, 1, 1000])
  })

  it('library case: delete folder with nested content', () => {
    const d = hashDiff(
      { data: [{ type: 'folder', name: 'folder/', size: undefined }] },
      { data: [{ type: 'folder', name: 'folder/', size: undefined }, { type: 'folder', name: 'folder/subFolder/', size: undefined }, { type: 'file', name: 'folder/subFolder/file.txt', size: 1000, hash: 'x' }] }
    )
    expect(d.delete).toEqual([{ type: 'folder', name: 'folder/subFolder/', size: undefined }])
    expect(d.sizeDelete).toBe(1000)
  })

  it('a deleted folder hides only what is inside it, not a sibling with the same prefix', () => {
    const d = hashDiff({ data: [] }, { data: [{ type: 'folder', name: 'a' }, { type: 'file', name: 'a/x.html', size: 1, hash: 'h' }, { type: 'file', name: 'ab.html', size: 1, hash: 'h' }, { type: 'folder', name: 'a2' }] })
    expect(d.delete.map((r) => r.name).sort()).toEqual(['a', 'a2', 'ab.html'])
  })

  it('replaces a file only when its sha256 changed', () => {
    const d = hashDiff({ data: [{ type: 'file', name: 'a.html', size: 5, hash: 'new' }, { type: 'file', name: 'b.html', size: 5, hash: 'same' }] }, { data: [{ type: 'file', name: 'a.html', size: 5, hash: 'old' }, { type: 'file', name: 'b.html', size: 5, hash: 'same' }] })
    expect(d.replace.map((r) => r.name)).toEqual(['a.html'])
    expect(d.same.map((r) => r.name)).toEqual(['b.html'])
  })
})

describe('server state', () => {
  const good = { description: 'x', version: '1.0.0', generatedTime: 1, data: [{ type: 'folder', name: 'assets' }, { type: 'file', name: 'assets/a.js', size: 1, hash: 'h' }] }

  it('accepts the action format and drops excluded entries and the state file itself', () => {
    const state = parseServerState(JSON.stringify(good))
    const withExtras = { ...state, data: [...state.data, { type: 'file', name: 'downloads/app/x.apk', size: 1, hash: 'h' }, { type: 'file', name: STATE_NAME, size: 1, hash: 'h' }] }
    expect(filterServerState(withExtras, OUR_EXCLUDES).data.map((r) => r.name)).toEqual(['assets', 'assets/a.js'])
  })

  it('refuses a state it would not handle exactly like the action (left to the fallback)', () => {
    const bad = [
      { ...good, version: '2.0.0' },
      { ...good, data: [{ type: 'folder', name: 'assets/' }] },
      { ...good, data: [{ type: 'file', name: '/index.html', size: 1, hash: 'h' }] },
      { ...good, data: [{ type: 'file', name: '../x', size: 1, hash: 'h' }] },
      { ...good, data: [{ type: 'file', name: 'x.html' }] },
      { ...good, data: undefined }
    ]
    for (const s of bad) expect(() => parseServerState(JSON.stringify(s)), JSON.stringify(s.data)).toThrow(/fallback/)
    expect(() => parseServerState('{not json')).toThrow()
  })
})

describe('upload plan', () => {
  const local = makeState([
    { type: 'folder', name: 'assets' },
    { type: 'file', name: 'assets/app.NEW.js', size: 300, hash: 'n' },
    { type: 'file', name: 'images/a.png', size: 900, hash: 'i' },
    { type: 'folder', name: 'images' },
    { type: 'file', name: 'index.html', size: 50, hash: 'new' },
    { type: 'folder', name: 'ro' },
    { type: 'file', name: 'ro/index.html', size: 40, hash: 'ro' }
  ])
  const server = makeState([
    { type: 'folder', name: 'assets' },
    { type: 'file', name: 'assets/app.OLD.js', size: 280, hash: 'o' },
    { type: 'file', name: 'index.html', size: 49, hash: 'old' },
    { type: 'folder', name: 'old-course' },
    { type: 'file', name: 'old-course/x.html', size: 10, hash: 'x' }
  ])

  it('orders the work: folders, assets, other files, HTML, then deletes', () => {
    const plan = planSync(hashDiff(local, server), local)
    expect(plan.createFolders).toEqual(['images', 'ro'])
    expect(plan.phases.map((p) => [p.id, p.files.map((f) => f.name)])).toEqual([
      [1, ['assets/app.NEW.js']],
      [2, ['images/a.png']],
      [3, ['index.html', 'ro/index.html']]
    ])
    expect(plan.deleteFiles).toEqual(['assets/app.OLD.js'])
    expect(plan.deleteFolders).toEqual(['old-course'])
  })

  it('puts every page last and every hashed chunk first', () => {
    expect(phaseOf('assets/chunks/theme.Drk89wdg.js')).toBe(1)
    expect(phaseOf('pdfs/x.pdf')).toBe(2)
    expect(phaseOf('sw.js')).toBe(2)
    expect(phaseOf('.htaccess')).toBe(2)
    expect(phaseOf('ro/sessions/x.html')).toBe(3)
  })

  it('never deletes (recursively) a folder that holds an excluded path', () => {
    expect(literalPrefix('downloads/app/**')).toBe('downloads/app')
    expect(literalPrefix('**/node_modules/**')).toBe('')
    expect(literalPrefix('robots.txt')).toBe('robots.txt')
    const del = (name) => ({ upload: [], replace: [], delete: [{ type: 'folder', name }] })
    expect(() => planSync(del('downloads'), local, { excludes: OUR_EXCLUDES })).toThrow(/excluded downloads\/app/)
    expect(() => planSync(del('downloads/app'), local, { excludes: OUR_EXCLUDES })).toThrow(/excluded/)
    expect(planSync(del('download'), local, { excludes: OUR_EXCLUDES }).deleteFolders).toEqual(['download'])
  })

  it('never deletes a folder or file the new site still uses', () => {
    expect(() => planSync({ upload: [], replace: [], delete: [{ type: 'folder', name: 'assets' }] }, local)).toThrow(/still uses/)
    expect(() => planSync({ upload: [], replace: [], delete: [{ type: 'file', name: 'index.html', size: 1 }] }, local)).toThrow(/still has/)
  })
})

describe('helpers', () => {
  it('compares two file lists as sets', () => {
    const a = makeState([{ type: 'file', name: 'a', size: 1, hash: 'h' }, { type: 'folder', name: 'f' }], 1)
    const b = makeState([{ type: 'folder', name: 'f' }, { type: 'file', name: 'a', size: 1, hash: 'h' }], 2)
    expect(compareStates(a, b).equal).toBe(true)
    expect(compareStates(a, makeState([{ type: 'file', name: 'a', size: 1, hash: 'x' }, { type: 'folder', name: 'f' }])).equal).toBe(false)
  })

  it('uses half of the highest number of connections that fully worked, at most 4', () => {
    const lvl = (requested, ok) => ({ requested, ok })
    expect(recommendConnections([lvl(2, 2), lvl(4, 4), lvl(6, 6), lvl(8, 8)])).toBe(4)
    expect(recommendConnections([lvl(2, 2), lvl(4, 4), lvl(6, 3)])).toBe(2)
    expect(recommendConnections([lvl(2, 1)])).toBe(1)
  })
})
