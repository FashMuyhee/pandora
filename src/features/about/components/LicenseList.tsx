import { Group } from '@/components/ui/Group';
import { Text } from '@/components/ui/Text';

import { LICENSE_TERMS, LICENSES } from '../licenses';
import { ExpandRow } from './ExpandRow';

/** Props for `LicenseList`. */
export interface LicenseListProps {
  /** Index of the open licence, or null. */
  open: number | null;
  onToggle: (index: number) => void;
}

/** Every bundled library with its licence; tap one to read its notice. */
export function LicenseList({ open, onToggle }: LicenseListProps) {
  return (
    <Group>
      {LICENSES.map((l, i) => (
        <ExpandRow key={l.name} title={l.name} trailing={l.license} open={open === i} onToggle={() => onToggle(i)} last={i === LICENSES.length - 1}>
          {l.copyright ? (
            <Text variant="caption" tone="secondary">
              {l.copyright}
            </Text>
          ) : null}
          <Text variant="caption" tone="tertiary" style={{ lineHeight: 17 }}>
            {LICENSE_TERMS[l.license] ?? LICENSE_TERMS[l.license.split(' ')[0]!] ?? 'See the library’s own licence file.'}
          </Text>
        </ExpandRow>
      ))}
    </Group>
  );
}
