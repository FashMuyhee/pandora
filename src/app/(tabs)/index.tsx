import { Screen } from '@/components/layout/Screen';
import { CategoryTiles } from '@/features/home/components/CategoryTiles';
import { FavouriteFiles } from '@/features/home/components/FavouriteFiles';
import { HomeHeader } from '@/features/home/components/HomeHeader';
import { PinnedFolders } from '@/features/home/components/PinnedFolders';
import { QuickFilters } from '@/features/home/components/QuickFilters';
import { RecentFiles } from '@/features/home/components/RecentFiles';
import { StorageSummary } from '@/features/home/components/StorageSummary';
import { useHomeShortcuts } from '@/features/home/hooks/useHomeShortcuts';
import { useStorageScan } from '@/features/storage/hooks/useStorageScan';
import { joinPath } from '@/lib/files';
import { openCategory, openFolder } from '@/lib/navigation';

/** Home (Main.dc.html): storage summary, categories, quick filters, recent files, favourites and pins. */
export default function HomeScreen() {
  const { primary, used, removable, scan, scannedAt, scanning } = useStorageScan();
  const root = primary?.path ?? '/storage/emulated/0';
  const openNamedFolder = (name: string) => openFolder(joinPath(root, name));
  // Recents come from the name index, which only exists with All files access (as `scan` does).
  const { recents, favourites, pins, openRecent, openPin } = useHomeShortcuts(scan ? root : undefined, scannedAt);

  return (
    <Screen>
      <HomeHeader />
      <StorageSummary primary={primary} used={used} removable={removable} scan={scan} scanning={scanning} />
      <CategoryTiles scan={scan} onOpenCategory={openCategory} />
      <QuickFilters scan={scan} onOpenFolder={openNamedFolder} onOpenCategory={openCategory} />
      <RecentFiles hits={recents} onOpen={openRecent} />
      <FavouriteFiles hits={favourites} onOpen={openRecent} />
      <PinnedFolders pins={pins} onOpen={openPin} />
    </Screen>
  );
}
