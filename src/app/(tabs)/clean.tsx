import { Screen } from '@/components/layout/Screen';
import { ScreenTitle } from '@/components/ui/ScreenTitle';
import { Text } from '@/components/ui/Text';

/** Clean tab (Clean.dc.html). The scan and suggestions arrive in M4. */
export default function CleanScreen() {
  return (
    <Screen gap={18}>
      <ScreenTitle title="Clean" subtitle="Free up space safely" />
      <Text variant="callout" tone="tertiary">
        Scanning for junk, duplicates and large files is coming soon.
      </Text>
    </Screen>
  );
}
