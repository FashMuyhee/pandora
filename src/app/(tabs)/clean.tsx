import { Screen } from '@/components/layout/Screen';
import { ScreenTitle } from '@/components/ui/ScreenTitle';
import { CleanList } from '@/features/clean/components/CleanList';

/** Clean tab (Clean.dc.html). Large files is live; the junk scan and duplicates arrive later in M4. */
export default function CleanScreen() {
  return (
    <Screen gap={18}>
      <ScreenTitle title="Clean" subtitle="Free up space safely" />
      <CleanList />
    </Screen>
  );
}
