/**
 * Pure utility functions for Hostico APK retention policy:
 * keep ONLY the single latest APK and remove all old APK files.
 */

export const LATEST_APK_FILENAME = 'qualiadept-lms-latest.apk'
export const APK_METADATA_FILENAME = 'apk-info.json'

/**
 * Given a list of filenames in the remote Hostico APK directory,
 * returns the exact list of old .apk files that must be deleted.
 *
 * @param {string[]} remoteFiles - Filenames present in the remote directory
 * @param {string} keepFilename - The single APK filename to keep (default: qualiadept-lms-latest.apk)
 * @returns {string[]} Old .apk filenames to remove
 */
export function selectOldApkFiles(remoteFiles = [], keepFilename = LATEST_APK_FILENAME) {
  if (!Array.isArray(remoteFiles)) return []
  return remoteFiles
    .filter((name) => typeof name === 'string' && name.toLowerCase().endsWith('.apk'))
    .filter((name) => name !== keepFilename)
}

/**
 * Given a list of filenames in the remote Hostico APK directory,
 * returns ALL .apk files (used before uploading a fresh APK to guarantee
 * zero stale/corrupt/old APKs remain).
 *
 * @param {string[]} remoteFiles
 * @returns {string[]}
 */
export function selectAllApkFiles(remoteFiles = []) {
  if (!Array.isArray(remoteFiles)) return []
  return remoteFiles.filter((name) => typeof name === 'string' && name.toLowerCase().endsWith('.apk'))
}

/**
 * Builds the JSON metadata payload published alongside the latest APK.
 * CI fast plan 5 (30 Dec 2026): `tree` is the git tree the APK was built from, in full (40 hex, never
 * shortened like `commit`), or null when unknown. A reused APK is shipped only when its tree equals
 * the merge commit's tree, so a null or malformed tree can never be reused.
 */
export function buildApkMetadata({
  version = '1.0.0',
  buildNumber = 1,
  commit = 'local',
  tree = null,
  sizeBytes = 0,
  sha256 = '',
  builtAt = new Date().toISOString(),
  fileName = LATEST_APK_FILENAME,
  downloadUrl = `/downloads/app/${LATEST_APK_FILENAME}`
} = {}) {
  const safeBytes = Number.isFinite(sizeBytes) && sizeBytes > 0 ? sizeBytes : 0
  return {
    version: String(version),
    buildNumber: Number(buildNumber) || 1,
    commit: String(commit).slice(0, 12),
    tree: typeof tree === 'string' && /^[0-9a-f]{40}$/.test(tree) ? tree : null,
    builtAt,
    fileName,
    downloadUrl,
    sizeBytes: safeBytes,
    sizeMB: (safeBytes / (1024 * 1024)).toFixed(2),
    sha256: String(sha256)
  }
}
