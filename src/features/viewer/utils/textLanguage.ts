/** Language names for the text viewer's language chip. Pure, no React. */

import { extensionOf } from '@/lib/files';

const LANGUAGES: Record<string, string> = {
  kt: 'Kotlin', kts: 'Kotlin', java: 'Java', js: 'JavaScript', mjs: 'JavaScript', cjs: 'JavaScript', jsx: 'JavaScript',
  ts: 'TypeScript', tsx: 'TypeScript', py: 'Python', rb: 'Ruby', go: 'Go', rs: 'Rust', swift: 'Swift', c: 'C', h: 'C',
  cpp: 'C++', cc: 'C++', hpp: 'C++', cs: 'C#', php: 'PHP', sh: 'Shell', bash: 'Shell', zsh: 'Shell', sql: 'SQL',
  json: 'JSON', xml: 'XML', html: 'HTML', htm: 'HTML', css: 'CSS', scss: 'SCSS', yml: 'YAML', yaml: 'YAML',
  toml: 'TOML', ini: 'INI', md: 'Markdown', markdown: 'Markdown', mdown: 'Markdown', mkd: 'Markdown',
  gradle: 'Gradle', properties: 'Properties', csv: 'CSV', log: 'Log', txt: 'Plain text', srt: 'Subtitles',
};

/** Extensions the text viewer opens (beyond what `kindOf` calls documents). */
const TEXT_EXTENSIONS = new Set([...Object.keys(LANGUAGES), 'conf', 'cfg', 'env', 'gitignore', 'lock', 'nfo', 'vtt']);

/**
 * Language label for a file name.
 *
 * @param name - File name.
 * @returns e.g. "Kotlin", or "Plain text" for unknown extensions.
 */
export function languageOf(name: string): string {
  return LANGUAGES[extensionOf(name)] ?? 'Plain text';
}

/**
 * Whether Pandora's text viewer should open a file.
 *
 * @param name - File name.
 * @returns True for source code, config, logs and plain text.
 */
export function isTextFile(name: string): boolean {
  return TEXT_EXTENSIONS.has(extensionOf(name));
}

/**
 * Whether a language gets syntax colours (prose and data formats stay plain).
 *
 * @param language - From `languageOf`.
 * @returns True for programming and markup languages.
 */
export function isCode(language: string): boolean {
  return !['Plain text', 'Markdown', 'CSV', 'Log', 'Subtitles'].includes(language);
}

/**
 * Whether a file is Markdown, so the text viewer offers a formatted preview.
 *
 * @param name - File name.
 * @returns True for `.md`, `.markdown`, `.mdown` and `.mkd`.
 */
export function isMarkdownFile(name: string): boolean {
  return languageOf(name) === 'Markdown';
}
