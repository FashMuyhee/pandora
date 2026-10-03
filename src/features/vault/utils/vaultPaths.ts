/** Vault paths. Pure functions. */

/**
 * Whether a path is a decrypted vault copy in the app cache (viewers then block screenshots).
 *
 * @param path - Absolute file path.
 * @returns True for files under the cache's `vault-open` folder.
 */
export function isVaultCopy(path: string): boolean {
  return path.includes('/cache/vault-open/');
}
