/** Extract sheet wording. Pure, no React. */

import type { ConflictPolicy } from 'pandora-core';

import { plural } from '@/lib/format';

/**
 * Line under the clash policy: what will happen to names that are taken.
 *
 * @param policy - Chosen policy.
 * @param clashes - Items that already exist at the destination (0 for a new folder).
 * @returns The note.
 */
export function policyNote(policy: ConflictPolicy, clashes: number): string {
  if (clashes === 0) return 'Nothing there has the same name, so nothing gets overwritten';
  const items = plural(clashes, 'item');
  if (policy === 'skip') return `${items} already there stay as they are`;
  if (policy === 'replace') return `${items} already there will be overwritten`;
  return `${clashes === 1 ? 'The copy gets' : 'Copies get'} " (2)" added to the name`;
}
