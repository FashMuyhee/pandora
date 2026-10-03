import { useState } from 'react';

import { basename } from '@/lib/files';
import { formatDateTime, plural } from '@/lib/format';
import { keys, usePersisted } from '@/lib/store';

import { exportSettings, restoreSettings } from '../services/settingsBackup';

/**
 * Backup of settings: export to a file in Download, restore from a picked file.
 *
 * @returns Last export time, status lines and the two actions.
 */
export function useSettingsBackup() {
  const [backupAt] = usePersisted<number>(keys.backupAt, 0);
  const [exportNote, setExportNote] = useState<string | null>(null);
  const [restoreNote, setRestoreNote] = useState<{ text: string; error: boolean } | null>(null);
  const [busy, setBusy] = useState(false);

  const runExport = async () => {
    const saved = await exportSettings();
    setExportNote(saved ? `Saved ${plural(saved.count, 'setting')} to Download/${basename(saved.path)}` : "Couldn't write the backup file");
  };

  const runRestore = async () => {
    setBusy(true);
    const result = await restoreSettings();
    setBusy(false);
    if (result.ok) setRestoreNote({ text: `Restored ${plural(result.count, 'setting')}`, error: false });
    else if (result.reason === 'invalid') setRestoreNote({ text: "That file isn't a Pandora settings backup", error: true });
    else if (result.reason === 'unreadable') setRestoreNote({ text: "Couldn't read that file", error: true });
  };

  return {
    lastExport: backupAt ? `Last export ${formatDateTime(backupAt)}` : 'Not exported yet',
    exportNote,
    restoreNote,
    busy,
    runExport,
    runRestore,
  };
}
