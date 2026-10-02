import { useLocalSearchParams } from 'expo-router';

import { AppDetail } from '@/features/apps/components/AppDetail';

/** One installed app (AppDetail.dc.html); `pkg` is its package name. */
export default function AppDetailScreen() {
  const { pkg } = useLocalSearchParams<{ pkg: string }>();
  return <AppDetail key={pkg} pkg={pkg} />;
}
