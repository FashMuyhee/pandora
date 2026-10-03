import { Group } from '@/components/ui/Group';
import { SwitchRow } from '@/components/ui/SwitchRow';
import { formatBytes, plural } from '@/lib/format';
import { openTrash } from '@/lib/navigation';

import { DEFAULT_SORTS, TRASH_DAYS } from '../constants';
import { useFilesSettingsPage } from '../hooks/useFilesSettingsPage';
import { SegmentSetting } from './SegmentSetting';
import { SettingsRow } from './SettingsRow';
import { SettingsScaffold } from './SettingsScaffold';
import { SettingsSection } from './SettingsSection';
import { ThumbnailCacheCard } from './ThumbnailCacheCard';

/** Files & trash settings (FilesSettings artboard). */
export function FilesSettingsContent() {
  const s = useFilesSettingsPage();
  const sort = DEFAULT_SORTS.some((o) => o.value === s.view.sort) ? (s.view.sort as (typeof DEFAULT_SORTS)[number]['value']) : 'modified';
  return (
    <SettingsScaffold title="Files & trash" parent="Settings">
      <SettingsSection title="Trash">
        <Group>
          <SwitchRow
            title="Use trash"
            subtitle={s.files.useTrash ? 'Deleted files can be restored' : 'Off: deletes are permanent'}
            value={s.files.useTrash}
            onChange={(useTrash) => s.setFiles({ useTrash })}
          />
          <SegmentSetting
            title="Empty automatically after"
            options={TRASH_DAYS}
            value={String(s.retention)}
            onChange={(v) => s.setRetention(Number(v))}
            disabled={!s.files.useTrash}
          />
          <SettingsRow
            icon="trash"
            title="Open trash"
            sub={s.trash ? `${plural(s.trash.count, 'item')} · ${formatBytes(s.trash.bytes)}` : 'Counting…'}
            onPress={openTrash}
            last
          />
        </Group>
      </SettingsSection>

      <SettingsSection title="Browsing">
        <Group>
          <SwitchRow title="Show hidden files" subtitle="Names starting with a dot" value={s.view.showHidden} onChange={s.setShowHidden} />
          <SwitchRow title="Folders first" value={s.view.foldersFirst} onChange={s.setFoldersFirst} />
          <SwitchRow
            title="Confirm before delete"
            subtitle="Ask even when trash is on"
            value={s.files.confirmDelete}
            onChange={(confirmDelete) => s.setFiles({ confirmDelete })}
          />
          <SegmentSetting title="Default sort" note="Folders with their own view keep it" options={DEFAULT_SORTS} value={sort} onChange={s.setSort} last />
        </Group>
      </SettingsSection>

      <SettingsSection title="Thumbnails">
        <Group>
          <ThumbnailCacheCard cache={s.cache} freed={s.freed} onClear={s.clearCache} />
          <SwitchRow
            title="Video thumbnails"
            subtitle="Uses a little more battery"
            value={s.files.videoThumbs}
            onChange={(videoThumbs) => s.setFiles({ videoThumbs })}
            last
          />
        </Group>
      </SettingsSection>
    </SettingsScaffold>
  );
}
