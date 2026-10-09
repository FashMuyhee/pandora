import { useNavigation } from 'expo-router';
import { useCallback } from 'react';

import { primaryRoot } from '@/features/access/utils/volumes';
import { goBackToFolder, type StackNavigatorHandle } from '@/lib/navigation';

import { useFolderStack } from './useFolderStack';

/**
 * Breadcrumb navigation for a folder screen: pops back to an ancestor folder already on this
 * screen's stack, or opens it when the folder was reached some other way (Search, Home).
 *
 * @returns `goTo(path)`, to pass to the breadcrumbs.
 */
export function useGoToAncestor(): (path: string) => void {
  const navigation: StackNavigatorHandle = useNavigation();
  const stack = useFolderStack();
  return useCallback((path: string) => goBackToFolder(path, stack, path === primaryRoot(), navigation), [navigation, stack]);
}
