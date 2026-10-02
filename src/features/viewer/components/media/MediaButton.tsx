import type { ReactNode } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { Icon, type IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';

/** Props for `MediaButton`. */
export interface MediaButtonProps {
  /** Icon, or `text` instead (the speed button shows "1.5×"). */
  icon?: IconName;
  text?: string;
  accessibilityLabel: string;
  onPress: () => void;
  color: string;
  /** Icon size (default 22). */
  size?: number;
  /** Diameter of the hit area (default 48). */
  diameter?: number;
  /** Background of the round button; transparent by default. */
  background?: string;
  /** Fills the icon (play triangle, active heart). */
  filled?: boolean;
  /** Caption under the icon (video tool row: "1×", "PiP"). */
  caption?: string;
  /** Drawn on top of the icon (the "10" in skip buttons). */
  overlay?: ReactNode;
  selected?: boolean;
}

/** Round icon button of the media players, optionally captioned. */
export function MediaButton({ icon, text, accessibilityLabel, onPress, color, size = 22, diameter = 48, background, filled, caption, overlay, selected }: MediaButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={selected === undefined ? undefined : { selected }}
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => [styles.item, { opacity: pressed ? 0.6 : 1 }]}
    >
      <Pressable pointerEvents="none" style={[styles.circle, { width: diameter, height: diameter, borderRadius: diameter / 2, backgroundColor: background ?? 'transparent' }]}>
        {icon ? (
          <Icon name={icon} size={size} color={color} fill={filled ? color : undefined} />
        ) : (
          <Text variant="label" color={color}>
            {text}
          </Text>
        )}
        {overlay}
      </Pressable>
      {!!caption && (
        <Text variant="micro" color={color}>
          {caption}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  item: { alignItems: 'center', gap: 2 },
  circle: { alignItems: 'center', justifyContent: 'center' },
});
