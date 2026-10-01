import type { TransferJob } from 'pandora-core';

import { formatBytes, plural } from '@/lib/format';
import { openJob } from '@/lib/navigation';
import { useTheme } from '@/theme';

import { finishedLine, jobVerb } from '../utils/operationsFormat';
import { JobRow } from './JobRow';
import { JobSection } from './JobSection';

/** Props for `QueueSections`. */
export interface QueueSectionsProps {
  queued: TransferJob[];
  paused: TransferJob[];
  finished: TransferJob[];
  onRemove: (id: string) => void;
  onResume: (id: string) => void;
}

/** Queued (remove), Paused (resume) and Finished today (view) groups under the running card. */
export function QueueSections({ queued, paused, finished, onRemove, onResume }: QueueSectionsProps) {
  const theme = useTheme();
  const muted = { fg: theme.colors.textSecondary, bg: theme.colors.control };
  const tones = {
    ok: { fg: theme.colors.success, bg: theme.colors.successSoft, icon: 'check' as const },
    bad: { fg: theme.colors.danger, bg: theme.colors.dangerSoft, icon: 'warn' as const },
    muted: { ...muted, icon: 'stopped' as const },
  };
  const title = (job: TransferJob) => `${jobVerb(job.spec.mode, 'base')} ${job.spec.title}`;
  // Sizes are measured when a job starts; until then the item count stands in.
  const size = (job: TransferJob) => (job.bytesTotal > 0 ? formatBytes(job.bytesTotal) : plural(job.spec.items.length, 'item'));
  const icon = (job: TransferJob) => (job.spec.mode === 'move' ? 'move' : 'copy');

  return (
    <>
      <JobSection title="Queued" count={queued.length}>
        {queued.map((job, i) => (
          <JobRow
            key={job.id}
            name={title(job)}
            meta={`Waiting · ${size(job)}`}
            icon={icon(job)}
            {...muted}
            onPress={() => openJob(job.id)}
            action={{ kind: 'icon', icon: 'close', label: 'Remove from queue', onPress: () => onRemove(job.id) }}
            separator={i < queued.length - 1}
          />
        ))}
      </JobSection>
      <JobSection title="Paused" count={paused.length}>
        {paused.map((job, i) => (
          <JobRow
            key={job.id}
            name={title(job)}
            meta={job.bytesTotal > 0 ? `Paused · ${formatBytes(job.bytesDone)} of ${formatBytes(job.bytesTotal)}` : `Paused · ${size(job)}`}
            icon={icon(job)}
            {...muted}
            onPress={() => openJob(job.id)}
            action={{ kind: 'icon', icon: 'play', label: 'Resume', onPress: () => onResume(job.id) }}
            separator={i < paused.length - 1}
          />
        ))}
      </JobSection>
      <JobSection title="Finished today" count={finished.length}>
        {finished.map((job, i) => {
          const line = finishedLine(job);
          const tone = tones[line.tone];
          return (
            <JobRow
              key={job.id}
              name={line.name}
              meta={line.meta}
              icon={tone.icon}
              fg={tone.fg}
              bg={tone.bg}
              metaColor={line.tone === 'bad' ? theme.colors.danger : undefined}
              onPress={() => openJob(job.id)}
              action={{ kind: 'link', label: 'View', onPress: () => openJob(job.id) }}
              separator={i < finished.length - 1}
            />
          );
        })}
      </JobSection>
    </>
  );
}
