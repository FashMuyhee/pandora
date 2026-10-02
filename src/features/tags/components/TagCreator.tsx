import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { ValidationHint } from '@/components/ui/ValidationHint';
import { useTheme } from '@/theme';

import { TAG_COLORS, TAG_NAME_MAX } from '../constants';

/** Props for `TagCreator`. */
export interface TagCreatorProps {
  name: string;
  onName: (name: string) => void;
  color: string;
  onColor: (color: string) => void;
  /** Why the name can't be used; null when it can. */
  problem: string | null;
  onCreate: () => void;
}

/** "Create tag": name, Add, and the colour swatches (Tags artboard). */
export function TagCreator({ name, onName, color, onColor, problem, onCreate }: TagCreatorProps) {
  const theme = useTheme();
  const ready = !!name.trim() && !problem;
  return (
    <View style={[styles.box, { backgroundColor: theme.colors.surface }]}>
      <Text variant="callout" tone="secondary">
        Create tag
      </Text>
      <View style={styles.row}>
        <View style={[styles.field, { backgroundColor: theme.colors.control, borderColor: problem ? theme.colors.danger : theme.colors.border }]}>
          <View style={[styles.dot, { backgroundColor: color }]} />
          <TextInput
            accessibilityLabel="Tag name"
            value={name}
            onChangeText={onName}
            onSubmitEditing={onCreate}
            placeholder="Tag name"
            placeholderTextColor={theme.colors.textTertiary}
            maxLength={TAG_NAME_MAX + 8}
            returnKeyType="done"
            cursorColor={theme.colors.accent}
            style={[theme.type.body, styles.input, { color: theme.colors.text }]}
          />
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: !ready }}
          disabled={!ready}
          onPress={onCreate}
          style={[styles.add, { backgroundColor: theme.colors.surfaceRaised, opacity: ready ? 1 : 0.4 }]}
        >
          <Icon name="plus" size={16} color={theme.colors.text} strokeWidth={2.2} />
          <Text variant="label">Add</Text>
        </Pressable>
      </View>
      {problem && <ValidationHint tone="bad" message={problem} />}
      <View accessibilityRole="radiogroup" accessibilityLabel="Tag colour" style={styles.swatches}>
        {TAG_COLORS.map((s) => {
          const on = s.color === color;
          return (
            <Pressable
              key={s.color}
              accessibilityRole="radio"
              accessibilityLabel={s.name}
              accessibilityState={{ checked: on }}
              onPress={() => onColor(s.color)}
              style={[styles.swatch, { borderColor: on ? theme.colors.text : 'transparent' }]}
            >
              <View style={[styles.swatchFill, { backgroundColor: s.color }]} />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { padding: 14, borderRadius: 20, gap: 10 },
  row: { flexDirection: 'row', gap: 8 },
  field: { flex: 1, minWidth: 0, height: 46, borderRadius: 14, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  input: { flex: 1, minWidth: 0, padding: 0 },
  add: { height: 46, paddingHorizontal: 16, borderRadius: 23, flexDirection: 'row', alignItems: 'center', gap: 6 },
  swatches: { flexDirection: 'row', justifyContent: 'space-between' },
  swatch: { width: 32, height: 32, borderRadius: 16, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  swatchFill: { width: 20, height: 20, borderRadius: 10 },
});
