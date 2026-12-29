/**
 * Sync state for the qualiadept.eu FTP deploy, in the exact format of
 * SamKirkland/FTP-Deploy-Action v4.3.4 (which bundles @samkirkland/ftp-deploy 1.2.3).
 *
 * The server keeps `/.ftp-deploy-sync-state.json`: the list of every file and folder of the
 * last deploy, with each file's size and sha256. A deploy compares it with the built site and
 * changes only what differs. scripts/ftp-parallel-deploy.mjs reads and writes this same file,
 * so the old action keeps working as the fallback on the very next run, and the other way round.
 *
 * Everything here is pure logic (no network), ported line by line from the library:
 *   - matchesExclude      = applyExcludeFilter (multimatch 5 / minimatch 3, matchBase + dot)
 *   - listLocalFiles      = getLocalFiles (sha256 hex, "/" separators, folders have no size)
 *   - filterServerState   = the exclude filter getServerFiles applies to the server list
 *   - hashDiff            = HashDiff.getDiffs (same merge walk, same delete optimisation)
 * tests/unit/ftpSyncState.test.mjs carries the library's own cases.
 */
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'

export const STATE_NAME = '.ftp-deploy-sync-state.json'
export const SYNC_FILE_VERSION = '1.0.0'
export const SYNC_FILE_DESCRIPTION =
  'DO NOT DELETE THIS FILE. This file is used to keep track of which files have been synced in the most recent deployment. If you delete this file a resync will need to be done (which can take a while) - read more: https://github.com/SamKirkland/FTP-Deploy-Action'

// ---------------------------------------------------------------------------
// Excludes: minimatch 3 semantics for the patterns we use ("**", "*", "?", literals).
// Anything else (braces, classes, negation, extglob) is refused rather than guessed.
// ---------------------------------------------------------------------------
const GLOBSTAR = Symbol('globstar')
const UNSUPPORTED = /[[\]{}()!+@\\]/

function compileSegment(seg) {
  if (seg === '**') return GLOBSTAR
  if (!/[*?]/.test(seg)) return seg
  let re = ''
  for (const ch of seg) {
    if (ch === '*') re += '[^/]*?'
    else if (ch === '?') re += '[^/]'
    else re += ch.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')
  }
  // With { dot: true } a wildcard may match a leading dot, but never the "." or ".." entries;
  // a segment with a wildcard never matches an empty segment
  const dotGuard = seg[0] === '.' ? '' : '(?!\\.{1,2}$)'
  return new RegExp(`^${dotGuard}(?=.)${re}$`)
}

export function compileExcludes(patterns) {
  return patterns.map((pattern) => {
    if (typeof pattern !== 'string' || pattern.trim() === '' || pattern.startsWith('#')) {
      throw new Error(`Unsupported exclude pattern: ${JSON.stringify(pattern)}`)
    }
    if (UNSUPPORTED.test(pattern)) throw new Error(`Unsupported exclude pattern: ${pattern}`)
    return { pattern, parts: pattern.split(/\/+/).map(compileSegment) }
  })
}

function matchOne(file, pattern) {
  let fi = 0
  let pi = 0
  for (; fi < file.length && pi < pattern.length; fi++, pi++) {
    const p = pattern[pi]
    const f = file[fi]
    if (p === GLOBSTAR) {
      if (pi + 1 === pattern.length) {
        // a trailing ** swallows the rest (with dot: true only "." and ".." stop it)
        for (; fi < file.length; fi++) if (file[fi] === '.' || file[fi] === '..') return false
        return true
      }
      for (let fr = fi; fr < file.length; fr++) {
        if (matchOne(file.slice(fr), pattern.slice(pi + 1))) return true
        if (file[fr] === '.' || file[fr] === '..') break
      }
      return false
    }
    const hit = typeof p === 'string' ? f === p : p.test(f)
    if (!hit) return false
  }
  if (fi === file.length && pi === pattern.length) return true
  if (fi === file.length) return false
  // pattern used up: only the empty segment after a folder's trailing slash may be left
  return fi === file.length - 1 && file[fi] === ''
}

function minimatch3(filePath, compiled) {
  const file = filePath.split(/\/+/)
  if (compiled.parts.length === 1) {
    // matchBase: a pattern without a slash is tried against the last name only
    let base = file[file.length - 1]
    for (let i = file.length - 1; i >= 0 && base === ''; i--) base = file[i]
    return matchOne([base], compiled.parts)
  }
  return matchOne(file, compiled.parts)
}

/** true when the path is excluded (applyExcludeFilter returns the opposite: "keep") */
export function matchesExclude(relPath, isDirectory, compiledExcludes) {
  const withFolderSlash = relPath + (isDirectory ? '/' : '')
  return compiledExcludes.some((c) => minimatch3(withFolderSlash, c))
}

// ---------------------------------------------------------------------------
// Local file list (getLocalFiles)
// ---------------------------------------------------------------------------
export function sha256File(file) {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')
}

export function listLocalFiles(localDir, excludes, { now = Date.now() } = {}) {
  const compiled = compileExcludes(excludes)
  const records = []
  const warnings = []
  const walk = (rel) => {
    const abs = rel ? path.join(localDir, rel) : localDir
    const entries = fs.readdirSync(abs, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))
    for (const entry of entries) {
      const name = rel ? `${rel}/${entry.name}` : entry.name
      // The state file itself is never part of the list (the action skips it on upload too)
      if (name === STATE_NAME) continue
      if (entry.isSymbolicLink()) {
        warnings.push(`symbolic link skipped: ${name}`)
        continue
      }
      if (entry.isDirectory()) {
        if (!matchesExclude(name, true, compiled)) records.push({ type: 'folder', name, size: undefined })
        // readdir-enhanced keeps crawling inside a filtered folder; its children are checked one by one
        walk(name)
      } else if (entry.isFile()) {
        if (matchesExclude(name, false, compiled)) continue
        const full = path.join(localDir, name)
        records.push({ type: 'file', name, size: fs.statSync(full).size, hash: sha256File(full) })
      }
    }
  }
  walk('')
  return { state: makeState(records, now), warnings }
}

export function makeState(records, now = Date.now()) {
  return { description: SYNC_FILE_DESCRIPTION, version: SYNC_FILE_VERSION, generatedTime: now, data: records }
}

/** Same bytes as createLocalState: JSON.stringify(state, undefined, 4) (folders lose `size`) */
export function serializeState(state) {
  return JSON.stringify(state, undefined, 4)
}

// ---------------------------------------------------------------------------
// Server state
// ---------------------------------------------------------------------------
/**
 * Parses the server file and refuses anything this uploader would not handle exactly like the
 * action: a wrong shape, an unknown version, absolute or "../" names, folder names with a
 * trailing slash (they would never match the local list, so the folder would be deleted).
 */
export function parseServerState(text) {
  const state = JSON.parse(text)
  const problems = []
  if (!state || typeof state !== 'object' || !Array.isArray(state.data)) problems.push('no data array')
  else {
    if (state.version !== SYNC_FILE_VERSION) problems.push(`version ${JSON.stringify(state.version)}`)
    for (const r of state.data) {
      if (!r || typeof r.name !== 'string' || r.name === '') { problems.push('record without a name'); break }
      if (r.type !== 'file' && r.type !== 'folder') { problems.push(`unknown type for ${r.name}`); break }
      if (r.name.startsWith('/') || r.name.endsWith('/') || r.name.includes('//') || r.name.split('/').some((s) => s === '..' || s === '.')) {
        problems.push(`unexpected name ${JSON.stringify(r.name)}`)
        break
      }
      if (r.type === 'file' && (typeof r.hash !== 'string' || !Number.isFinite(r.size))) { problems.push(`file without hash/size: ${r.name}`); break }
    }
  }
  if (problems.length) throw new Error(`Unexpected server sync state (${problems.join('; ')}): leaving this deploy to the FTP-Deploy-Action fallback`)
  return state
}

export function filterServerState(state, excludes) {
  const compiled = compileExcludes(excludes)
  return {
    ...state,
    data: state.data.filter((r) => r.name !== STATE_NAME && !matchesExclude(r.name, r.type === 'folder', compiled))
  }
}

// ---------------------------------------------------------------------------
// Diff (HashDiff.getDiffs, unchanged)
// ---------------------------------------------------------------------------
export function hashDiff(localFiles, serverFiles) {
  const upload = []
  const del = []
  const replace = []
  const same = []
  let sizeUpload = 0
  let sizeDelete = 0
  let sizeReplace = 0

  const local = [...localFiles.data].sort((a, b) => a.name.localeCompare(b.name))
  const server = [...serverFiles.data].sort((a, b) => a.name.localeCompare(b.name))

  let li = 0
  let si = 0
  while (li + si < local.length + server.length) {
    const l = local[li]
    const s = server[si]
    let cmp = 0
    if (l === undefined) cmp = 1
    if (s === undefined) cmp = -1
    if (l !== undefined && s !== undefined) cmp = l.name.localeCompare(s.name)

    if (cmp < 0) {
      upload.push(l)
      sizeUpload += l.size ?? 0
      li += 1
    } else if (cmp > 0) {
      del.push(s)
      sizeDelete += s.size ?? 0
      si += 1
    } else {
      if (l.type === 'file' && s.type === 'file') {
        if (l.hash === s.hash) same.push(l)
        else {
          sizeReplace += l.size ?? 0
          replace.push(l)
        }
      }
      li += 1
      si += 1
    }
  }

  // Same optimisation as the action: nothing inside a folder that is deleted as a whole (the
  // folder delete is recursive). One fix over the action (review of PR #44): the prefix ends at
  // a "/", so deleting folder "a" no longer hides the sibling file "ab.html" from the deletes.
  const foldersToDelete = del.filter((r) => r.type === 'folder')
  const inside = (name, folder) => name.startsWith(folder.endsWith('/') ? folder : `${folder}/`)
  const optimizedDelete = del.filter(
    (item) => !foldersToDelete.some((folder) => item.name !== folder.name && inside(item.name, folder.name))
  )

  return { upload, delete: optimizedDelete, replace, same, sizeDelete, sizeReplace, sizeUpload }
}

// ---------------------------------------------------------------------------
// Upload order: a visitor must never get a page that points to a file not uploaded yet
// ---------------------------------------------------------------------------
export const PHASES = [
  { id: 1, label: 'hashed assets (assets/)' },
  { id: 2, label: 'images, PDFs and other files' },
  { id: 3, label: 'HTML pages' }
]

export function phaseOf(name) {
  if (name.startsWith('assets/')) return 1
  if (name.endsWith('.html')) return 3
  return 2
}

/**
 * Turns a diff into the ordered work: folders to create, files per phase (new and changed),
 * files to delete, folders to delete. Checks that no planned delete touches a path the new
 * site still uses (it cannot happen with hashDiff; this guards the guard).
 */
export function planSync(diff, localState, { excludes = [] } = {}) {
  const localNames = new Set(localState.data.map((r) => r.name))
  const createFolders = diff.upload.filter((r) => r.type === 'folder').map((r) => r.name).sort()
  const files = [...diff.upload, ...diff.replace].filter((r) => r.type === 'file' && r.name !== STATE_NAME)
  const phases = PHASES.map((p) => ({ ...p, files: files.filter((r) => phaseOf(r.name) === p.id).sort((a, b) => b.size - a.size) }))
  const deleteFiles = diff.delete.filter((r) => r.type === 'file' && r.name !== STATE_NAME).map((r) => r.name)
  const deleteFolders = diff.delete.filter((r) => r.type === 'folder').map((r) => r.name)
  for (const name of deleteFiles) {
    if (localNames.has(name)) throw new Error(`Refusing to delete ${name}: the new site still has it`)
  }
  for (const folder of deleteFolders) {
    const used = localState.data.find((r) => r.name === folder || r.name.startsWith(`${folder}/`))
    if (used) throw new Error(`Refusing to delete folder ${folder}: the new site still uses ${used.name}`)
    // A folder delete is recursive on the server: never one that holds an excluded path
    // (downloads/app/** belongs to the APK step)
    for (const pattern of excludes) {
      const prefix = literalPrefix(pattern)
      if (prefix && (prefix === folder || prefix.startsWith(`${folder}/`))) {
        throw new Error(`Refusing to delete folder ${folder}: it holds the excluded ${pattern}`)
      }
    }
  }
  return { createFolders, phases, deleteFiles, deleteFolders }
}

/** The folders before the first wildcard of a pattern: "downloads/app/**" -> "downloads/app" */
export function literalPrefix(pattern) {
  const out = []
  for (const seg of pattern.split(/\/+/)) {
    if (/[*?]/.test(seg)) break
    out.push(seg)
  }
  return out.length === pattern.split(/\/+/).length ? pattern : out.join('/')
}

/** Set comparison of two file lists (order and generatedTime ignored) */
export function compareStates(a, b) {
  const key = (r) => JSON.stringify([r.type, r.name, r.type === 'file' ? r.size : null, r.type === 'file' ? r.hash : null])
  const ka = new Set(a.data.map(key))
  const kb = new Set(b.data.map(key))
  const onlyA = [...ka].filter((k) => !kb.has(k)).map((k) => JSON.parse(k))
  const onlyB = [...kb].filter((k) => !ka.has(k)).map((k) => JSON.parse(k))
  return { equal: onlyA.length === 0 && onlyB.length === 0 && a.data.length === b.data.length, onlyA, onlyB, countA: a.data.length, countB: b.data.length }
}

/** Recommended number of parallel connections from a probe: half the highest level that fully worked */
export function recommendConnections(levels, { max = 4 } = {}) {
  let best = 0
  for (const l of levels) {
    if (l.ok === l.requested) best = Math.max(best, l.requested)
    else break
  }
  return Math.max(1, Math.min(max, Math.floor(best / 2)))
}

export function formatBytes(n) {
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} kB`
  return `${(n / 1024 / 1024).toFixed(1)} MB`
}
