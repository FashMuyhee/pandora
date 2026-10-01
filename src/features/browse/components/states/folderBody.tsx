import type { ListResult } from 'pandora-core';

import { Text } from '@/components/ui/Text';

import { EmptyState } from './EmptyState';
import { ErrorState } from './ErrorState';
import { LoadingState } from './LoadingState';
import { RestrictedState } from './RestrictedState';

/** Inputs for `folderBody`. */
export interface FolderBodyInput {
  path: string;
  restricted: boolean;
  /** Listing result, or null while loading. */
  result: ListResult | null;
  columns: number;
  /** Entries before filtering / after filtering. */
  total: number;
  shown: number;
  canCreate: boolean;
  onCreate: () => void;
}

/**
 * Picks the non-list state for a folder (restricted, loading, error, empty, filtered out).
 *
 * @returns The state's element, or null when the entries themselves should render.
 */
export function folderBody({ path, restricted, result, columns, total, shown, canCreate, onCreate }: FolderBodyInput) {
  if (restricted) return <RestrictedState path={path} />;
  if (!result) return <LoadingState columns={columns} />;
  if (result.errorCode !== 0) return <ErrorState errorCode={result.errorCode} message={result.error} />;
  if (total === 0) return <EmptyState canCreate={canCreate} onCreate={onCreate} />;
  if (shown === 0) {
    return (
      <Text variant="callout" tone="tertiary" style={{ paddingVertical: 24 }}>
        Nothing here matches this filter.
      </Text>
    );
  }
  return null;
}
