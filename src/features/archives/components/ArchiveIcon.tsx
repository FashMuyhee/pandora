import { IconWell } from '@/components/ui/IconWell';
import { useTheme } from '@/theme';

/** The archive glyph in its tinted well, at the top of the archive sheets. */
export function ArchiveIcon({ size = 48 }: { size?: number }) {
  const theme = useTheme();
  const tone = theme.colors.kinds.archive;
  return <IconWell icon="archive" size={size} radius={Math.round(size * 0.29)} background={tone.bg} color={tone.fg} iconSize={Math.round(size * 0.46)} />;
}
