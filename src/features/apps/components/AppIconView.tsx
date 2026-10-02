import { Image } from 'expo-image';
import { View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { useTheme } from '@/theme';

import { useAppIcon } from '../hooks/useAppIcon';

/** Props for `AppIconView`. */
export interface AppIconViewProps {
  pkg: string;
  /** Edge in px. */
  size: number;
}

/** An installed app's launcher icon, or the APK glyph while it loads. */
export function AppIconView({ pkg, size }: AppIconViewProps) {
  const theme = useTheme();
  const uri = useAppIcon(pkg);
  if (uri) return <Image source={{ uri }} recyclingKey={uri} contentFit="contain" style={{ width: size, height: size }} accessibilityIgnoresInvertColors />;
  return (
    <View style={{ width: size, height: size, borderRadius: size * 0.29, backgroundColor: theme.colors.kinds.apk.bg, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name="apps" size={size * 0.48} color={theme.colors.kinds.apk.fg} />
    </View>
  );
}
