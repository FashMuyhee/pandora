import type { TrueSheet } from '@lodev09/react-native-true-sheet';
import type { SortKey } from 'pandora-core';
import { useState, type RefObject } from 'react';
import { Pressable, View } from 'react-native';

import { Sheet } from '@/components/sheet/Sheet';
import { Button, Chip, Segmented, SwitchRow } from '@/components/ui/controls';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { formatCount } from '@/lib/format';
import { useTheme } from '@/theme';

import { ORDER_LABELS, SORT_LABELS, type GroupBy, type Layout, type ViewOptions } from './viewOptions';

const LAYOUTS: { value: Layout; label: string; icon: IconName }[] = [
  { value: 'list', label: 'List', icon: 'listBullets' },
  { value: 'grid', label: 'Grid', icon: 'grid' },
  { value: 'gallery', label: 'Gallery', icon: 'gallery' },
];
const SORTS: SortKey[] = ['name', 'modified', 'size', 'kind'];
const GROUPS: { value: GroupBy; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'date', label: 'Date' },
  { value: 'type', label: 'Type' },
  { value: 'size', label: 'Size' },
];

interface Props {
  ref: RefObject<TrueSheet | null>;
  folderName: string;
  itemCount: number;
  options: ViewOptions;
  perFolder: boolean;
  onApply: (options: ViewOptions, perFolder: boolean) => void;
}

/**
 * View options (ViewOptions.dc.html): layout, sort chips, sort-aware order, group by, toggles.
 * Edits are a draft until Done; dismissing discards them.
 */
export function ViewOptionsSheet({ ref, folderName, itemCount, options, perFolder, onApply }: Props) {
  const theme = useTheme();
  const [draft, setDraft] = useState(options);
  const [only, setOnly] = useState(perFolder);
  const set = (patch: Partial<ViewOptions>) => setDraft((d) => ({ ...d, ...patch }));
  const labels = ORDER_LABELS[draft.sort];

  return (
    <Sheet
      ref={ref}
      onWillPresent={() => {
        setDraft(options);
        setOnly(perFolder);
      }}
    >
      <View style={{ gap: 18 }}>
        <View style={{ gap: 4 }}>
          <Text variant="title" style={{ fontSize: 22, letterSpacing: -0.5 }} accessibilityRole="header">
            View options
          </Text>
          <Text variant="bodyRegular" tone="secondary" style={{ fontSize: 14 }}>
            {folderName} · {formatCount(itemCount)} items
          </Text>
        </View>

        <Section label="Layout">
          <View accessibilityRole="radiogroup" accessibilityLabel="Layout" style={{ flexDirection: 'row', gap: 8 }}>
            {LAYOUTS.map((l) => {
              const on = draft.layout === l.value;
              const color = on ? theme.colors.accent : theme.colors.textSecondary;
              return (
                <Pressable
                  key={l.value}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  onPress={() => set({ layout: l.value })}
                  style={{
                    flex: 1,
                    height: 80,
                    borderRadius: 18,
                    borderWidth: 1.5,
                    borderColor: on ? theme.colors.accent : theme.colors.border,
                    backgroundColor: on ? theme.colors.accentSoft : theme.colors.surface,
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                  }}
                >
                  <Icon name={l.icon} size={22} color={color} />
                  <Text variant="callout" color={color} style={{ fontFamily: theme.type.label.fontFamily }}>
                    {l.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Section>

        <Section label="Sort by">
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {SORTS.map((s) => (
              <Chip key={s} label={SORT_LABELS[s]} selected={draft.sort === s} onPress={() => set({ sort: s })} />
            ))}
          </View>
        </Section>

        <Section label="Order">
          <Segmented
            accessibilityLabel="Order"
            value={draft.order}
            onChange={(order) => set({ order })}
            options={[
              { value: 'a', label: labels[0] },
              { value: 'b', label: labels[1] },
            ]}
          />
        </Section>

        <Section label="Group by">
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {GROUPS.map((g) => (
              <Chip key={g.value} label={g.label} selected={draft.group === g.value} onPress={() => set({ group: g.value })} />
            ))}
          </View>
        </Section>

        <View style={{ backgroundColor: theme.colors.surface, borderRadius: 20, overflow: 'hidden' }}>
          <SwitchRow title="Folders first" value={draft.foldersFirst} onChange={(v) => set({ foldersFirst: v })} />
          <SwitchRow
            title="Show hidden files"
            subtitle="Dot files like .nomedia and .thumbnails"
            value={draft.showHidden}
            onChange={(v) => set({ showHidden: v })}
          />
          <SwitchRow
            title="Apply to this folder only"
            subtitle={only ? 'Other folders keep your default view' : 'Becomes the default for every folder'}
            value={only}
            onChange={setOnly}
            last
          />
        </View>

        <Button
          label="Done"
          onPress={() => {
            onApply(draft, only);
            ref.current?.dismiss();
          }}
        />
      </View>
    </Sheet>
  );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 8 }}>
      <Text variant="callout" tone="secondary">
        {label}
      </Text>
      {children}
    </View>
  );
}
