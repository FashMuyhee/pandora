import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { plural } from '@/lib/format';

import type { ProblemFile } from '../hooks/useJobDetail';
import { ProblemRow } from './ProblemRow';

/** Props for `ProblemList`. */
export interface ProblemListProps {
  problems: ProblemFile[];
}

/** "3 files failed · 2 not copied" and one expandable row per file; nothing when all went well. */
export function ProblemList({ problems }: ProblemListProps) {
  if (problems.length === 0) return null;
  const notReached = problems.filter((p) => p.notReached).length;
  const failed = problems.length - notReached;
  const title = [failed && `${plural(failed, 'file')} failed`, notReached && `${plural(notReached, 'file')} not copied`].filter(Boolean).join(' · ');
  return (
    <View style={styles.root}>
      <Text variant="callout" tone="secondary" accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      {problems.map((p, i) => (
        <ProblemRow key={p.index} problem={p} separator={i < problems.length - 1} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { paddingTop: 8 },
  title: { fontWeight: '600', paddingBottom: 2 },
});
