import Animated from 'react-native-reanimated';

import { Chip } from '@/components/ui/Chip';
import { Icon } from '@/components/ui/Icon';
import { useSpringRotation } from '@/lib/motion';
import { useTheme } from '@/theme';

import { SORT_CHIP } from '../constants';
import type { ViewOptions } from '../types';
import { isDescending } from '../utils/viewOptions';

/** Props for `SortChip`. */
export interface SortChipProps {
  options: Pick<ViewOptions, 'sort' | 'order'>;
  /** Reverses the sort order. */
  onFlip: () => void;
}

/** Chip naming the current sort, with an arrow that spins to show the direction. */
export function SortChip({ options, onFlip }: SortChipProps) {
  const theme = useTheme();
  const desc = isDescending(options.sort, options.order);
  const arrow = useSpringRotation(desc ? 0 : 180, theme.springs.snappy, theme.reduceMotion);
  const label = SORT_CHIP[options.sort];
  return (
    <Chip
      label={label}
      accessibilityLabel={`Sorted by ${label.toLowerCase()}, ${desc ? 'descending' : 'ascending'}. Tap to reverse.`}
      onPress={onFlip}
      trailing={
        <Animated.View style={arrow}>
          <Icon name="arrowDown" size={12} color={theme.colors.textSecondary} strokeWidth={2.4} />
        </Animated.View>
      }
    />
  );
}
