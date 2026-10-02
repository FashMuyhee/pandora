import { View } from 'react-native';

import { Snackbar } from '@/components/feedback/Snackbar';
import { Toast } from '@/components/feedback/Toast';
import { Screen } from '@/components/layout/Screen';
import { OverlaySlot } from '@/components/layout/OverlaySlot';
import { openDuplicates } from '@/lib/navigation';

import { useCleanScreen } from '../hooks/useCleanScreen';
import { CleanButton } from './CleanButton';
import { CleanGroupList } from './CleanGroupList';
import { CleanSummary } from './CleanSummary';
import { DuplicatesCard } from './DuplicatesCard';

/** The Clean tab's content (Clean artboard): figure, duplicates, file groups, Clean button. */
export function CleanContent() {
  const c = useCleanScreen();
  return (
    <View style={{ flex: 1 }}>
      <Screen gap={18}>
        <CleanSummary bytes={c.freed ?? c.plan.bytes} done={c.freed !== null} bar={c.bar} />
        <DuplicatesCard
          scan={c.duplicates.scan}
          groups={c.duplicates.review}
          bytes={c.duplicates.part.bytes}
          included={c.included.has('duplicates')}
          onToggle={() => c.toggle('duplicates')}
          onScan={c.scanDuplicates}
          onReview={openDuplicates}
          ready={c.ready}
        />
        <CleanGroupList groups={c.groups} parts={c.parts} included={c.included} onToggle={c.toggle} />
        <CleanButton bytes={c.plan.bytes} freed={c.freed} busy={c.busy} onPress={() => void c.clean()} />
      </Screen>
      <OverlaySlot>
        <Toast message={c.feedback.toast} />
      </OverlaySlot>
      <OverlaySlot>
        <Snackbar snackbar={c.feedback.snackbar} onAction={c.feedback.actSnackbar} />
      </OverlaySlot>
    </View>
  );
}
