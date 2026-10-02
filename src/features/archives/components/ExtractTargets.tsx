import { View } from 'react-native';

import { Group } from '@/components/ui/Group';
import { Text } from '@/components/ui/Text';
import { displayPath } from '@/features/access/utils/volumes';
import { joinPath } from '@/lib/files';

import type { ExtractTarget } from '../types';
import { RadioRow } from './RadioRow';

/** Props for `ExtractTargets`. */
export interface ExtractTargetsProps {
  target: ExtractTarget;
  /** Folder holding the archive. */
  here: string;
  /** Name of the new folder ("photos-september"). */
  newFolderName: string;
  chosen: string | null;
  onTarget: (target: ExtractTarget) => void;
  /** Opens the destination picker. */
  onChoose: () => void;
}

/** "Extract to" radio list: here, a new folder, or a chosen folder (Extract artboard). */
export function ExtractTargets({ target, here, newFolderName, chosen, onTarget, onChoose }: ExtractTargetsProps) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="Extract to" style={{ gap: 8 }}>
      <Text variant="callout" tone="secondary">
        Extract to
      </Text>
      <Group bordered={false} style={{ overflow: 'hidden' }}>
        <RadioRow title="Here" detail={`${displayPath(here)} /`} selected={target === 'here'} onPress={() => onTarget('here')} />
        <RadioRow
          title="New folder"
          detail={`${displayPath(joinPath(here, newFolderName))} /`}
          selected={target === 'newFolder'}
          onPress={() => onTarget('newFolder')}
        />
        <RadioRow
          title={chosen ? 'Chosen folder' : 'Choose folder…'}
          detail={chosen ? `${displayPath(chosen)} /` : 'Browse your folders'}
          selected={target === 'chosen'}
          onPress={onChoose}
          chevron
          last
        />
      </Group>
    </View>
  );
}
