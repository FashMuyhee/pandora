import type { IconName } from '@/components/ui/Icon';

/** Filter chips of the vault browser (VaultBrowser artboard). */
export type VaultFilter = 'all' | 'photos' | 'videos' | 'docs';

/** Chip order and labels. */
export const VAULT_FILTERS: { key: VaultFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'photos', label: 'Photos' },
  { key: 'videos', label: 'Videos' },
  { key: 'docs', label: 'Docs' },
];

/** What the vault promises (VaultSetup artboard). */
export const VAULT_FACTS: { icon: IconName; text: string }[] = [
  { icon: 'lock', text: 'Each file is encrypted with AES-256-GCM. Names too.' },
  { icon: 'shield', text: 'The key lives in Android Keystore and never leaves this phone.' },
  { icon: 'eyeOff', text: 'Hidden from the gallery and other apps. Screenshots blocked.' },
];

/** Small print on the vault lock screen. */
export const VAULT_FOOTNOTE = 'AES-256 · hidden from gallery · screenshots blocked';

/** Words in a recovery phrase. */
export const PHRASE_LENGTH = 24;
