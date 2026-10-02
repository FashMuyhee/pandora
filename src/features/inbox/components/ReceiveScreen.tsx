import { useEffect, useRef } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { SheetHandle } from '@/components/sheet/Sheet';
import { BackButton } from '@/components/ui/BackButton';
import { Button } from '@/components/ui/Button';
import { PhaseButton } from '@/components/ui/PhaseButton';
import { Text } from '@/components/ui/Text';
import { ValidationHint } from '@/components/ui/ValidationHint';
import { displayPath } from '@/features/access/utils/volumes';
import { DestinationSheet } from '@/features/transfer/components/DestinationSheet';
import { formatBytes, plural } from '@/lib/format';
import { goBack, openFolder } from '@/lib/navigation';
import { useTheme } from '@/theme';

import { useReceive } from '../hooks/useReceive';
import { FolderChoice } from './FolderChoice';
import { IncomingRow } from './IncomingRow';

/** Save to Pandora: files shared from another app, a destination folder, and Save. */
export function ReceiveScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { items, folder, pickDraft, choose, save, phase, failed, close } = useReceive();
  const pickSheet = useRef<SheetHandle>(null);
  const bytes = items.reduce((n, i) => n + Math.max(i.size, 0), 0);
  const noun = items.length === 1 ? 'file' : 'files';
  const done = phase === 'done';

  // Shared items are forgotten once this screen goes away.
  useEffect(() => close, [close]);

  return (
    <View style={[styles.root, { backgroundColor: theme.colors.ground, paddingTop: insets.top + 16 }]}>
      <View style={styles.bar}>
        <BackButton accessibilityLabel="Close" />
      </View>
      <View style={styles.title}>
        <Text variant="subhead" tone="tertiary">
          Shared with Pandora
        </Text>
        <Text variant="largeTitle" accessibilityRole="header">
          {`Save ${plural(items.length, noun)}`}
        </Text>
        {bytes > 0 && (
          <Text variant="mono" tone="secondary">
            {formatBytes(bytes)}
          </Text>
        )}
      </View>
      <FlatList
        data={items}
        keyExtractor={(i, n) => `${i.uri}#${n}`}
        renderItem={({ item }) => <IncomingRow item={item} />}
        style={styles.list}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <Text variant="callout" tone="tertiary">
            Nothing to save. Share files to Pandora from another app.
          </Text>
        }
      />
      <View style={[styles.footer, { paddingBottom: insets.bottom + 16, borderTopColor: theme.colors.separator }]}>
        <FolderChoice folder={folder} onPress={() => pickSheet.current?.present()} />
        {done && (
          <ValidationHint
            tone="ok"
            message={`Saved to ${displayPath(folder)}${failed > 0 ? ` · ${failed} couldn't be read` : ''}`}
          />
        )}
        {!done && failed > 0 && <ValidationHint tone="bad" message="Couldn't read the shared files. Try sharing them again." />}
        {done ? (
          <View style={styles.row}>
            <View style={styles.half}>
              <Button label="Done" variant="secondary" onPress={goBack} />
            </View>
            <View style={styles.half}>
              <Button
                label="Open folder"
                onPress={() => {
                  goBack();
                  openFolder(folder);
                }}
              />
            </View>
          </View>
        ) : (
          <PhaseButton
            phase={phase}
            labels={[`Save ${plural(items.length, noun)} here`, 'Saving…', 'Saved']}
            disabled={items.length === 0}
            onPress={save}
          />
        )}
      </View>
      <DestinationSheet
        ref={pickSheet}
        draft={items.length > 0 ? pickDraft : null}
        labels={{ title: 'Save to', confirm: 'Choose this folder' }}
        onConfirm={(dest) => choose(dest)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  bar: { paddingLeft: 8, height: 48, justifyContent: 'center' },
  title: { paddingHorizontal: 20, paddingTop: 10, gap: 2 },
  list: { flex: 1 },
  listContent: { paddingHorizontal: 20, paddingTop: 12 },
  footer: { paddingHorizontal: 20, paddingTop: 14, gap: 12, borderTopWidth: StyleSheet.hairlineWidth },
  row: { flexDirection: 'row', gap: 8 },
  half: { flex: 1 },
});
