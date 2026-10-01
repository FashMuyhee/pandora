import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';

import type { Crumb } from '../types';
import { Breadcrumbs } from './Breadcrumbs';

/** Props for `FolderHeader`. */
export interface FolderHeaderProps {
  crumbs: Crumb[];
  folderName: string;
  /** "24 items · 1.2 GB" */
  summary: string;
  onNavigate: (path: string) => void;
  /** Filter bar, when the folder has entries to filter. */
  children?: ReactNode;
}

/** List header: breadcrumbs, large folder title, summary line and the filter bar. */
export function FolderHeader({ crumbs, folderName, summary, onNavigate, children }: FolderHeaderProps) {
  return (
    <View>
      <View style={styles.titles}>
        <Breadcrumbs crumbs={crumbs} current={folderName} onNavigate={onNavigate} />
        <Text variant="largeTitle" accessibilityRole="header" numberOfLines={2} style={styles.title}>
          {folderName}
        </Text>
        <Text variant="subhead" tone="secondary" tabular style={styles.summary}>
          {summary}
        </Text>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  titles: { paddingTop: 10 },
  title: { marginTop: 4 },
  summary: { marginTop: 2 },
});
