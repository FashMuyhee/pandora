/** The batch rename pattern engine (BatchRename artboard). Pure functions, no React. */

import { getPandoraCore, type FileEntry } from 'pandora-core';

import { forbiddenChar, joinName, splitName } from './renameName';
import type { NameCheck } from './validateName';

/** Tokens offered as chips under the pattern field. */
export const PATTERN_TOKENS = ['{name}', '{n:03}', '{date:yyyyMMdd}', '{ext}'] as const;

/** Batch rename settings. */
export interface BatchOptions {
  /** e.g. "Trip-{n:03}". Without `{ext}` each file keeps its own extension. */
  pattern: string;
  /** First number for `{n}`. */
  start: number;
  /** Find & replace is on. */
  findEnabled: boolean;
  find: string;
  replace: string;
}

/** One row of the before → after preview. */
export interface BatchItem {
  entry: FileEntry;
  before: string;
  after: string;
  /** Collides with another new name or an existing file. */
  clash: boolean;
}

const pad = (n: number, width: number) => String(n).padStart(width, '0');

/** Formats a timestamp with yyyy / MM / dd placeholders. */
function formatStamp(ms: number, format: string): string {
  const d = new Date(ms);
  return format.replace('yyyy', String(d.getFullYear())).replace('MM', pad(d.getMonth() + 1, 2)).replace('dd', pad(d.getDate(), 2));
}

/**
 * New name for one entry.
 *
 * Tokens: `{name}` original stem, `{n}` / `{n:03}` running number (zero-padded), `{date}` /
 * `{date:yyyyMMdd}` modified date, `{ext}` original extension. Find & replace then runs on the
 * result. Without `{ext}` the original extension is kept.
 *
 * @param entry - The entry being renamed.
 * @param index - Its position in the batch (0-based).
 * @param options - Pattern settings.
 * @returns The new full name.
 */
export function applyPattern(entry: FileEntry, index: number, options: BatchOptions): string {
  const { stem, ext } = splitName(entry.name, entry.kind === 'directory');
  let out = options.pattern
    .replace(/\{n(?::(\d+))?\}/g, (_m, width?: string) => pad(options.start + index, width ? parseInt(width, 10) : 1))
    .replace(/\{name\}/g, stem)
    .replace(/\{date(?::([^}]*))?\}/g, (_m, format?: string) => formatStamp(entry.modifiedMs, format || 'yyyyMMdd'))
    .replace(/\{ext\}/g, ext);
  if (options.findEnabled && options.find) out = out.split(options.find).join(options.replace);
  return options.pattern.includes('{ext}') ? out : joinName(out, ext);
}

/**
 * Builds the whole batch and validates it.
 *
 * @param entries - Entries to rename, in order.
 * @param options - Pattern settings.
 * @param others - Names in the folder that are not being renamed (clash candidates).
 * @returns `items` for the preview and the overall `check` (ok only when every name works).
 */
export function buildBatch(entries: FileEntry[], options: BatchOptions, others: ReadonlySet<string>): { items: BatchItem[]; check: NameCheck } {
  const afters = entries.map((e, i) => applyPattern(e, i, options));
  const counts = new Map<string, number>();
  for (const a of afters) counts.set(a.toLowerCase(), (counts.get(a.toLowerCase()) ?? 0) + 1);
  const othersLower = new Set([...others].map((n) => n.toLowerCase()));
  const items = entries.map((entry, i): BatchItem => {
    const after = afters[i]!;
    const lower = after.toLowerCase();
    return { entry, before: entry.name, after, clash: (counts.get(lower) ?? 0) > 1 || othersLower.has(lower) };
  });

  const n = items.length;
  const clashes = items.filter((it) => it.clash).length;
  const bad = afters.map(forbiddenChar).find(Boolean);
  let check: NameCheck;
  if (!options.pattern.trim()) check = { tone: 'bad', message: 'Pattern is empty' };
  else if (bad) check = { tone: 'bad', message: `Can’t use  ${bad}  in names` };
  else if (clashes) check = { tone: 'bad', message: `${clashes} names clash · add {n}` };
  else if (afters.some((a) => !getPandoraCore().isValidName(a))) check = { tone: 'bad', message: 'Some names aren’t allowed' };
  else if (items.every((it) => it.after === it.before)) check = { tone: 'muted', message: 'Names don’t change' };
  else check = { tone: 'ok', message: `${n} ${n === 1 ? 'name' : 'names'} · no clashes` };
  return { items, check };
}

/**
 * Appends a token to the pattern; `{ext}` gets a leading dot when needed.
 *
 * @param pattern - Current pattern.
 * @param token - One of `PATTERN_TOKENS`.
 * @returns The new pattern.
 */
export function insertToken(pattern: string, token: string): string {
  return pattern + (token === '{ext}' && !pattern.endsWith('.') ? `.${token}` : token);
}
