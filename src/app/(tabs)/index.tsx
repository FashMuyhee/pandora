import { Screen } from '@/components/layout/Screen';
import { CategoryTiles } from '@/features/home/components/CategoryTiles';
import { HomeHeader } from '@/features/home/components/HomeHeader';
import { PinnedFolders } from '@/features/home/components/PinnedFolders';
import { QuickFilters } from '@/features/home/components/QuickFilters';
import { StorageSummary } from '@/features/home/components/StorageSummary';
import { useStorageScan } from '@/features/storage/hooks/useStorageScan';
import { joinPath } from '@/lib/files';
import { openFolder } from '@/lib/navigation';

/** Home (Main.dc.html): storage summary, categories, quick filters and pinned folders. */
export default function HomeScreen() {
  const { primary, used, removable, scan, scanning } = useStorageScan();
  const root = primary?.path ?? '/storage/emulated/0';
  const openNamedFolder = (name: string) => openFolder(joinPath(root, name));

  return (
    <Screen>
      <HomeHeader />
      <StorageSummary primary={primary} used={used} removable={removable} scan={scan} scanning={scanning} />
      <CategoryTiles scan={scan} onOpenFolder={openNamedFolder} />
      <QuickFilters scan={scan} onOpenFolder={openNamedFolder} />
      <PinnedFolders onOpenFolder={openNamedFolder} />
    </Screen>
  );
}
