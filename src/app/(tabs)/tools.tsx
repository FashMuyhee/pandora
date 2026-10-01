import { Screen } from '@/components/layout/Screen';
import { ScreenTitle } from '@/components/ui/ScreenTitle';
import { StorageAnalyzerCard } from '@/features/tools/components/StorageAnalyzerCard';
import { ToolCollection } from '@/features/tools/components/ToolCollection';
import { ViewToggle } from '@/features/tools/components/ViewToggle';
import type { ToolsView } from '@/features/tools/constants';
import { keys, usePersisted } from '@/lib/store';

/** Tools hub (Tools.dc.html) with grid/list toggle and live analyzer stats. */
export default function ToolsScreen() {
  const [view, setView] = usePersisted<ToolsView>(keys.toolsView, 'grid');
  return (
    <Screen gap={18}>
      <ScreenTitle title="Tools" subtitle="Space, apps, sharing and privacy" accessory={<ViewToggle value={view} onChange={setView} />} />
      <StorageAnalyzerCard />
      <ToolCollection view={view} />
    </Screen>
  );
}
