import type { ArchiveInfo } from 'pandora-core';
import { useRef, useState, type RefObject } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { Sheet, type SheetHandle } from '@/components/sheet/Sheet';
import { SheetFooterButtons } from '@/components/sheet/SheetFooterButtons';
import { SheetHeader } from '@/components/sheet/SheetHeader';
import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { ValidationHint } from '@/components/ui/ValidationHint';
import { basename } from '@/lib/files';
import { plural } from '@/lib/format';

import { useArchivePassword } from '../hooks/useArchivePassword';
import { archiveCounts } from '../utils/archiveTree';
import { ArchiveIcon } from './ArchiveIcon';
import { CheckRow } from './CheckRow';
import { PasswordField } from './PasswordField';

/** Props for `ArchivePasswordSheet`. */
export interface ArchivePasswordSheetProps {
  ref: RefObject<SheetHandle | null>;
  path: string;
  /** What `inspect` said without the password (format and encryption for the subtitle). */
  locked: ArchiveInfo | null;
  /** Called from "Open archive" with the readable listing, the password and the remember choice. */
  onOpen: (info: ArchiveInfo, password: string, remember: boolean) => void;
  /** Cancel: leave the archive. */
  onCancel: () => void;
}

/** Archive password sheet (ArchivePassword artboard): password, remember, then "Unlocked". */
export function ArchivePasswordSheet({ ref, path, locked, onOpen, onCancel }: ArchivePasswordSheetProps) {
  const input = useRef<TextInput>(null);
  const [unlocked, setUnlocked] = useState<{ info: ArchiveInfo; password: string; remember: boolean } | null>(null);
  const form = useArchivePassword(path, (info, password, remember) => setUnlocked({ info, password, remember }));
  const subtitle = [locked?.format === '7z' ? '7z' : locked?.format.toUpperCase(), locked?.encryption].filter(Boolean).join(' · ');
  const message = form.wrong ? `Wrong password. ${plural(form.attempts, 'attempt')} so far, check caps lock.` : 'Password is case sensitive.';
  const counts = unlocked ? archiveCounts(unlocked.info.entries) : null;

  return (
    <Sheet
      ref={ref}
      dismissible={false}
      onWillPresent={() => {
        form.reset();
        setUnlocked(null);
      }}
      onDidPresent={() => input.current?.focus()}
    >
      <View style={styles.body}>
        <SheetHeader title={basename(path)} subtitle={subtitle} monoSubtitle leading={<ArchiveIcon size={56} />} />
        {!unlocked ? (
          <>
            <View style={styles.copy}>
              <Text variant="title" accessibilityRole="header" style={styles.heading}>
                Enter password
              </Text>
              <Text variant="bodyRegular" tone="secondary" style={{ fontSize: 14 }}>
                {locked?.namesEncrypted ? 'This archive and its file names are encrypted.' : 'The files in this archive are encrypted.'} Enter the password to
                browse or extract it.
              </Text>
            </View>
            <View style={styles.field}>
              <PasswordField ref={input} value={form.password} onChange={form.setPassword} onSubmit={() => void form.submit()} invalid={form.wrong} />
              <ValidationHint tone={form.wrong ? 'bad' : 'muted'} message={message} />
            </View>
            <CheckRow label="Remember until Pandora is closed" checked={form.remember} onToggle={form.toggleRemember} />
            <SheetFooterButtons onCancel={onCancel}>
              <Button label={form.checking ? 'Checking…' : 'Unlock'} disabled={!form.password || form.checking} onPress={() => void form.submit()} />
            </SheetFooterButtons>
          </>
        ) : (
          <>
            <View style={styles.copy}>
              <Text variant="title" accessibilityRole="header" style={styles.heading}>
                Unlocked
              </Text>
              <Text variant="bodyRegular" tone="secondary" style={{ fontSize: 14 }}>
                {plural(counts!.files, 'file')} in {plural(counts!.folders, 'folder')}. The archive opens read-only; extract files to change them.
              </Text>
            </View>
            <SheetFooterButtons
              onCancel={() => {
                form.reset();
                setUnlocked(null);
              }}
              cancelLabel="Lock again"
            >
              <Button
                label="Open archive"
                onPress={() => {
                  onOpen(unlocked.info, unlocked.password, unlocked.remember);
                  ref.current?.dismiss();
                }}
              />
            </SheetFooterButtons>
          </>
        )}
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  body: { gap: 16 },
  copy: { gap: 6 },
  heading: { fontSize: 22, letterSpacing: -0.5 },
  field: { gap: 8 },
});
