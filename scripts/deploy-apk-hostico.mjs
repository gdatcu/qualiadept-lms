#!/usr/bin/env node
/**
 * Deploys the verified latest Android APK to Hostico via FTP,
 * removes ALL previous/old APK files from /downloads/app/,
 * and verifies that strictly ONE APK (qualiadept-lms-latest.apk) remains.
 */
import fs from 'node:fs'
import path from 'node:path'
import { Client } from 'basic-ftp'
import {
  LATEST_APK_FILENAME,
  APK_METADATA_FILENAME,
  selectAllApkFiles
} from './apkCleanupUtils.mjs'

const REMOTE_DIR = process.env.APK_REMOTE_DIR || '/downloads/app'
const LOCAL_APK_PATH = path.resolve(process.env.LOCAL_APK_PATH || `artifacts/apk/${LATEST_APK_FILENAME}`)
const LOCAL_META_PATH = path.resolve(process.env.LOCAL_META_PATH || `artifacts/apk/${APK_METADATA_FILENAME}`)

const FTP_SERVER = process.env.FTP_SERVER
const FTP_USERNAME = process.env.FTP_USERNAME
const FTP_PASSWORD = process.env.FTP_PASSWORD

async function connectFtp(client) {
  const baseConfig = {
    host: FTP_SERVER,
    user: FTP_USERNAME,
    password: FTP_PASSWORD
  }

  // Try FTPS (explicit TLS) first, then fall back to plain FTP (matching FTP-Deploy-Action behavior)
  try {
    await client.access({ ...baseConfig, secure: true, secureOptions: { rejectUnauthorized: false } })
    console.log('[Hostico APK] Connected via FTPS (explicit TLS)')
  } catch (tlsErr) {
    console.log('[Hostico APK] Explicit TLS unavailable, falling back to FTP:', tlsErr.message)
    await client.access({ ...baseConfig, secure: false })
    console.log('[Hostico APK] Connected via FTP')
  }
}

async function main() {
  if (!FTP_SERVER || !FTP_USERNAME || !FTP_PASSWORD) {
    console.error('[Hostico APK] Missing FTP_SERVER, FTP_USERNAME, or FTP_PASSWORD env vars.')
    process.exit(1)
  }

  if (!fs.existsSync(LOCAL_APK_PATH)) {
    console.error(`[Hostico APK] APK file not found at ${LOCAL_APK_PATH}`)
    process.exit(1)
  }

  const client = new Client(60_000)
  client.ftp.verbose = false

  try {
    await connectFtp(client)
    await client.ensureDir(REMOTE_DIR)
    await client.cd(REMOTE_DIR)

    // 1. Remove ALL existing/old .apk files so only the newly verified latest APK exists
    const existingList = await client.list()
    const existingNames = existingList.map((item) => item.name)
    const oldApks = selectAllApkFiles(existingNames)

    for (const oldApk of oldApks) {
      console.log(`[Hostico APK] Removing old APK: ${REMOTE_DIR}/${oldApk}`)
      await client.remove(oldApk)
    }

    // 2. Upload the single latest APK
    const sizeMB = (fs.statSync(LOCAL_APK_PATH).size / (1024 * 1024)).toFixed(2)
    console.log(`[Hostico APK] Uploading ${LATEST_APK_FILENAME} (${sizeMB} MB) to ${REMOTE_DIR}/...`)
    await client.uploadFrom(LOCAL_APK_PATH, LATEST_APK_FILENAME)

    // 3. Upload apk-info.json metadata if present
    if (fs.existsSync(LOCAL_META_PATH)) {
      console.log(`[Hostico APK] Uploading ${APK_METADATA_FILENAME} to ${REMOTE_DIR}/...`)
      await client.uploadFrom(LOCAL_META_PATH, APK_METADATA_FILENAME)
    }

    // 4. Verify strictly ONE .apk file exists on Hostico
    const finalList = await client.list()
    const finalApks = selectAllApkFiles(finalList.map((item) => item.name))
    console.log(`[Hostico APK] Final APKs in ${REMOTE_DIR}:`, finalApks)

    if (finalApks.length !== 1 || finalApks[0] !== LATEST_APK_FILENAME) {
      throw new Error(
        `Expected strictly 1 APK (${LATEST_APK_FILENAME}) in ${REMOTE_DIR}, found: ${JSON.stringify(finalApks)}`
      )
    }

    console.log(`[Hostico APK] Success! Only latest APK (${LATEST_APK_FILENAME}) is stored on Hostico.`)
  } finally {
    client.close()
  }
}

main().catch((err) => {
  console.error('[Hostico APK] Deployment failed:', err)
  process.exit(1)
})
