/** Extract sheet wording. Pure, no React. */

import type { ConflictPolicy } from 'pandora-core';

import { plural } from '@/lib/format';

/** A clash policy for the whole extraction, or "ask" to choose per clashing name. */
export type ExtractPolicy = ConflictPolicy | 'ask';

/**
 * Line under the clash policy: what will happen to names that are taken.
 *
 * @param policy - Chosen policy.
 * @param clashes - Items that already exist at the destination (0 for a new folder).
 * @returns The note.
 */
export function policyNote(policy: ExtractPolicy, clashes: number): string {
  if (clashes === 0) return 'Nothing there has the same name, so nothing gets overwritten';
  if (policy === 'ask') return clashes === 1 ? 'One name is taken: pick what happens to it below' : `${clashes} names are taken: pick what happens to each below`;
  const items = plural(clashes, 'item');
  if (policy === 'skip') return `${items} already there stay as they are`;
  if (policy === 'replace') return `${items} already there will be overwritten`;
  return `${clashes === 1 ? 'The copy gets' : 'Copies get'} " (2)" added to the name`;
}

/** One extraction run: these entries with this policy. */
export interface ExtractGroup {
  policy: ConflictPolicy;
  /** Entry paths (a folder brings everything inside it). */
  entries: string[];
}

/**
 * Splits an "Ask" extraction into runs by the choice made for each clashing top-level name.
 * Names marked Skip are left out; names without a clash go in with Keep both (nothing to clash).
 *
 * @param topNames - Top-level names being extracted.
 * @param picked - Chosen entry paths; empty for the whole archive.
 * @param choices - Choice per clashing name.
 * @returns The runs to start, in order; empty when everything is skipped.
 */
export function clashGroups(topNames: string[], picked: readonly string[], choices: Record<string, ConflictPolicy>): ExtractGroup[] {
  const groups = new Map<ConflictPolicy, string[]>();
  for (const name of topNames) {
    const policy = choices[name] ?? 'keepBoth';
    if (policy === 'skip') continue;
    // Keep the user's own picks inside this name; with no picks, the whole name.
    const inside = picked.filter((p) => p === name || p.startsWith(`${name}/`));
    const entries = picked.length === 0 ? [name] : inside;
    groups.set(policy, [...(groups.get(policy) ?? []), ...entries]);
  }
  return [...groups].map(([policy, entries]) => ({ policy, entries }));
}
