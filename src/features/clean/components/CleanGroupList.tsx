import { Group } from '@/components/ui/Group';
import { openCollection } from '@/lib/navigation';

import { CLEAN_GROUPS, CLEAN_ORDER, type CleanKey } from '../constants';
import type { CleanGroups, CleanPart } from '../types';
import { groupSubtitle } from '../utils/cleanPlan';
import { CleanGroupRow } from './CleanGroupRow';

/** Props for `CleanGroupList`. */
export interface CleanGroupListProps {
  groups: CleanGroups;
  parts: CleanPart[];
  included: ReadonlySet<CleanKey>;
  onToggle: (key: CleanKey) => void;
}

/** Large files, old downloads, installed APKs, screenshots and thumbnail caches, each with a review link. */
export function CleanGroupList({ groups, parts, included, onToggle }: CleanGroupListProps) {
  return (
    <Group>
      {CLEAN_ORDER.map((key, i) => (
        <CleanGroupRow
          key={key}
          title={CLEAN_GROUPS[key].title}
          subtitle={groupSubtitle(key, groups[key])}
          icon={CLEAN_GROUPS[key].icon}
          bytes={parts.find((p) => p.key === key)?.bytes ?? 0}
          included={included.has(key)}
          onToggle={() => onToggle(key)}
          onReview={() => openCollection(key)}
          last={i === CLEAN_ORDER.length - 1}
        />
      ))}
    </Group>
  );
}
