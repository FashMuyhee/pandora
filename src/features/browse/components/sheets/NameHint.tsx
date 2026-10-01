import { StyleSheet } from 'react-native';

import { Text } from '@/components/ui/Text';
import { ValidationHint } from '@/components/ui/ValidationHint';

import { FORBIDDEN_CHARS, type NameCheck } from '../../utils/validateName';

/** Props for `NameHint`. */
export interface NameHintProps {
  check: NameCheck;
  /** Current name length, for the "12/255" counter. */
  length: number;
}

/** Live validation line under the name field, plus the list of forbidden characters. */
export function NameHint({ check, length }: NameHintProps) {
  return (
    <>
      <ValidationHint
        tone={check.tone}
        message={check.message}
        trailing={
          <Text variant="mono" tone="tertiary">
            {length}/255
          </Text>
        }
      />
      <Text variant="caption" tone="tertiary" style={styles.forbidden}>
        Not allowed:{' '}
        <Text variant="mono" tone="secondary" style={styles.chars}>
          {FORBIDDEN_CHARS}
        </Text>
      </Text>
    </>
  );
}

const styles = StyleSheet.create({
  forbidden: { paddingHorizontal: 4 },
  chars: { letterSpacing: 2 },
});
