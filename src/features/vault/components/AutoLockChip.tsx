import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { Text } from '@/components/ui/Text';
import { formatWait } from '@/features/security/utils/lockMessages';
import { useTheme } from '@/theme';

import { useIdleCountdown } from '../hooks/useIdleCountdown';

const R = 6;
const LENGTH = 2 * Math.PI * R;

/** "Auto-lock in 4:32" with a draining ring; also runs the idle lock while the vault shows. */
export function AutoLockChip() {
  const theme = useTheme();
  const { secondsLeft, fraction } = useIdleCountdown();
  return (
    <View style={[styles.chip, { borderColor: theme.colors.border }]}>
      <Svg width={16} height={16} viewBox="0 0 16 16">
        <Circle cx={8} cy={8} r={R} stroke={theme.colors.separator} strokeWidth={2} fill="none" />
        <Circle
          cx={8}
          cy={8}
          r={R}
          stroke={theme.colors.accent}
          strokeWidth={2}
          fill="none"
          strokeDasharray={`${LENGTH * fraction} ${LENGTH}`}
          strokeLinecap="round"
          transform="rotate(-90 8 8)"
        />
      </Svg>
      <Text variant="caption" tone="secondary" tabular>
        Auto-lock in {formatWait(secondsLeft * 1000)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: { height: 28, paddingHorizontal: 10, borderRadius: 14, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 6 },
});
