import type { TrueSheet } from '@lodev09/react-native-true-sheet';
import * as Haptics from 'expo-haptics';
import { getPandoraCore } from 'pandora-core';
import { useRef, useState, type RefObject } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { Sheet } from '@/components/sheet/Sheet';
import { Button, Segmented } from '@/components/ui/controls';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { ERRNO, joinPath } from '@/lib/files';
import { useTheme } from '@/theme';

export type NewKind = 'folder' | 'file';

interface Props {
  ref: RefObject<TrueSheet | null>;
  /** Absolute folder path the item is created in. */
  parentPath: string;
  /** "Internal / Download" */
  locationLabel: string;
  existingNames: Set<string>;
  kind: NewKind;
  onKindChange: (kind: NewKind) => void;
  onCreated: (name: string) => void;
}

type Tone = 'ok' | 'bad' | 'muted';

function validate(name: string, existing: Set<string>, kind: NewKind): [Tone, string] {
  const trimmed = name.trim();
  if (!trimmed) return ['muted', kind === 'folder' ? 'Give the folder a name' : 'Give the file a name'];
  if (!getPandoraCore().isValidName(trimmed)) {
    if (/[/\\:*?"<>|]/.test(trimmed)) return ['bad', 'That character is not allowed in names'];
    if (/[ .]$/.test(trimmed)) return ['bad', 'Names cannot end with a space or a dot'];
    return ['bad', 'That name is not allowed'];
  }
  const lower = trimmed.toLowerCase();
  for (const n of existing) if (n.toLowerCase() === lower) return ['bad', `${trimmed} already exists here`];
  return ['ok', 'Looks good'];
}

/** New folder / New file sheet (NewFolder.dc.html) with live name validation. */
export function NewItemSheet({ ref, parentPath, locationLabel, existingNames, kind, onKindChange, onCreated }: Props) {
  const theme = useTheme();
  const input = useRef<TextInput>(null);
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [tone, message] = error ? (['bad', error] as [Tone, string]) : validate(name, existingNames, kind);
  const toneColor = { ok: theme.colors.success, bad: theme.colors.danger, muted: theme.colors.textTertiary }[tone];
  const tile = kind === 'folder' ? theme.colors.kinds.folder : theme.colors.kinds.doc;

  const create = () => {
    if (tone !== 'ok') return;
    const finalName = kind === 'file' && !name.includes('.') ? `${name.trim()}.txt` : name.trim();
    const path = joinPath(parentPath, finalName);
    const core = getPandoraCore();
    const errno = kind === 'folder' ? core.createFolder(path) : core.createFile(path);
    if (errno !== 0) {
      setError(
        errno === ERRNO.EEXIST
          ? `${finalName} already exists here`
          : errno === ERRNO.EACCES || errno === ERRNO.EPERM
            ? 'Pandora is not allowed to write here'
            : `Could not create it (error ${errno})`,
      );
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    ref.current?.dismiss();
    onCreated(finalName);
  };

  return (
    <Sheet
      ref={ref}
      onWillPresent={() => {
        setName('');
        setError(null);
      }}
      onDidPresent={() => input.current?.focus()}
    >
      <View style={{ gap: 16 }}>
        <View style={{ gap: 4 }}>
          <Text variant="title" style={{ fontSize: 22, letterSpacing: -0.5 }} accessibilityRole="header">
            {kind === 'folder' ? 'New folder' : 'New file'}
          </Text>
          <Text variant="bodyRegular" tone="secondary" style={{ fontSize: 14 }}>
            In {locationLabel}
          </Text>
        </View>

        <Segmented
          accessibilityLabel="What to create"
          value={kind}
          onChange={(k) => {
            setError(null);
            onKindChange(k);
          }}
          options={[
            { value: 'folder', label: 'Folder' },
            { value: 'file', label: 'Text file' },
          ]}
        />

        <View style={{ gap: 8 }}>
          <Text variant="callout" tone="secondary" nativeID="new-item-name">
            Name
          </Text>
          <View
            style={{
              height: 54,
              borderRadius: 16,
              backgroundColor: theme.colors.control,
              borderWidth: 1.5,
              borderColor: tone === 'bad' ? theme.colors.danger : theme.colors.accent,
              boxShadow: `0 0 0 4px ${tone === 'bad' ? `${theme.colors.danger}29` : `${theme.colors.accent}24`}`,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              paddingLeft: 12,
              paddingRight: 8,
            }}
          >
            <View style={{ width: 32, height: 32, borderRadius: 10, backgroundColor: tile.bg, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name={kind === 'folder' ? 'folder' : 'document'} size={18} color={tile.fg} />
            </View>
            <TextInput
              ref={input}
              accessibilityLabelledBy="new-item-name"
              value={name}
              onChangeText={(t) => {
                setError(null);
                setName(t);
              }}
              onSubmitEditing={create}
              placeholder={kind === 'folder' ? 'Folder name' : 'notes.txt'}
              placeholderTextColor={theme.colors.textTertiary}
              autoCorrect={false}
              autoCapitalize="sentences"
              maxLength={255}
              returnKeyType="done"
              cursorColor={theme.colors.accent}
              selectionColor={`${theme.colors.accent}55`}
              style={[theme.type.body, { flex: 1, fontSize: 16, color: theme.colors.text, padding: 0 }]}
            />
            {name.length > 0 && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Clear name"
                onPress={() => setName('')}
                style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: theme.colors.border, alignItems: 'center', justifyContent: 'center' }}
              >
                <Icon name="close" size={14} color={theme.colors.text} strokeWidth={2.4} />
              </Pressable>
            )}
          </View>
          <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 4, minHeight: 18 }}>
            <Icon name={tone === 'ok' ? 'check' : tone === 'bad' ? 'warn' : 'info'} size={14} color={toneColor} strokeWidth={2.2} />
            <Text variant="subhead" color={toneColor} style={{ flex: 1 }}>
              {message}
            </Text>
            <Text variant="mono" tone="tertiary">
              {name.length}/255
            </Text>
          </View>
          <Text variant="caption" tone="tertiary" style={{ paddingHorizontal: 4 }}>
            Not allowed:{' '}
            <Text variant="mono" tone="secondary" style={{ letterSpacing: 2 }}>
              / \ : * ? {'"'} {'<'} {'>'} |
            </Text>
          </Text>
        </View>

        <View style={{ flexDirection: 'row', gap: 8 }}>
          <View style={{ flex: 1 }}>
            <Button label="Cancel" variant="secondary" onPress={() => ref.current?.dismiss()} />
          </View>
          <View style={{ flex: 2 }}>
            <Button label="Create" disabled={tone !== 'ok'} onPress={create} />
          </View>
        </View>
      </View>
    </Sheet>
  );
}
