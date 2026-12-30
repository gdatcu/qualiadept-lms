#!/usr/bin/env node
/**
 * Generates apk-info.json metadata (version, buildNumber, commit, tree, sizeBytes, sizeMB, sha256)
 * for the freshly built and verified qualiadept-lms-latest.apk.
 */
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import {
  LATEST_APK_FILENAME,
  APK_METADATA_FILENAME,
  buildApkMetadata
} from './apkCleanupUtils.mjs'

const pkg = JSON.parse(fs.readFileSync(path.resolve('package.json'), 'utf8'))
const apkDir = path.resolve(process.env.APK_OUT_DIR || 'artifacts/apk')
const apkPath = path.join(apkDir, LATEST_APK_FILENAME)
const metaPath = path.join(apkDir, APK_METADATA_FILENAME)

if (!fs.existsSync(apkPath)) {
  console.error(`[apk-meta] APK not found at ${apkPath}`)
  process.exit(1)
}

const buffer = fs.readFileSync(apkPath)
const sha256 = crypto.createHash('sha256').update(buffer).digest('hex')

const metadata = buildApkMetadata({
  version: pkg.version || '1.0.0',
  buildNumber: Number(process.env.GITHUB_RUN_NUMBER || 1),
  // APK_COMMIT (set by the workflow) is the PR head on a PR run; GITHUB_SHA is then a test merge
  commit: process.env.APK_COMMIT || process.env.GITHUB_SHA || 'local',
  // APK_TREE (set by the workflow): the tree of the checked-out commit, on a PR run the test merge,
  // i.e. the tree every test job of that run tested. Both APK checks of a reused build compare it
  // with the merge commit's tree; without it (local build) it is null and the APK is never reused.
  tree: process.env.APK_TREE || null,
  sizeBytes: buffer.length,
  sha256
})

fs.writeFileSync(metaPath, JSON.stringify(metadata, null, 2) + '\n', 'utf8')
console.log(`[apk-meta] Wrote ${metaPath}:`, metadata)
