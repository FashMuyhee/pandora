import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ActiveJobCard } from '@/features/operations/components/ActiveJobCard';
import { NothingRunning } from '@/features/operations/components/NothingRunning';
import { PillButton } from '@/features/operations/components/PillButton';
import { QueueSections } from '@/features/operations/components/QueueSections';
import { ScreenTitle } from '@/features/operations/components/ScreenTitle';
import { useOperations } from '@/features/operations/hooks/useOperations';
import { openJob } from '@/lib/navigation';
import { useTheme } from '@/theme';

/** Operations (OperationsQueue artboard): the running copy or move, the queue and today's history. */
export default function OperationsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const ops = useOperations();
  const { active } = ops;

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.ground }}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}>
        <ScreenTitle
          crumb="Tools"
          title="Operations"
          summary={ops.summary}
          right={ops.allLabel ? <PillButton label={ops.allLabel} onPress={ops.toggleAll} /> : undefined}
        />
        <View collapsable={false} style={{ paddingHorizontal: 20, paddingTop: 16 }}>
          {active ? (
            <ActiveJobCard job={active} onToggle={() => ops.toggle(active)} onCancel={() => ops.cancel(active.id)} onOpen={() => openJob(active.id)} />
          ) : (
            <NothingRunning />
          )}
        </View>
        <QueueSections queued={ops.queued} paused={ops.paused} finished={ops.finished} onRemove={ops.remove} onResume={ops.resume} />
      </ScrollView>
    </View>
  );
}
