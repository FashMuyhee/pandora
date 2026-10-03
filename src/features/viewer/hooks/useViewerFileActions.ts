import { useToast } from '@/components/feedback/useToast';
import { moveToTrash } from '@/features/trash/services/trashService';
import { isVaultCopy } from '@/features/vault/utils/vaultPaths';
import { goBack } from '@/lib/navigation';

import { shareWithOtherApp } from '../services/openFile';

/**
 * Share and Move to Trash for viewers that show one file (video, audio, PDF, text, APK).
 * Trashing closes the viewer, since there is nothing left to show.
 *
 * @param path - Absolute path of the file on screen.
 * @returns `share()`, `trash()` (undefined for a decrypted vault copy, which isn't a real file) and
 *   `toast` (failure message or null, for `<Toast>`).
 */
export function useViewerFileActions(path: string) {
  const toast = useToast();
  return {
    share: () => {
      if (!shareWithOtherApp(path)) toast.show("Couldn't share this file");
    },
    trash: isVaultCopy(path)
      ? undefined
      : async () => {
          const { moved } = await moveToTrash([path]);
          if (moved.length === 0) toast.show("Couldn't move to Trash");
          else goBack();
        },
    toast: toast.message,
  };
}
