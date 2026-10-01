import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

import { matchRange } from '../utils/results';

/** Props for `HighlightedName`. */
export interface HighlightedNameProps {
  name: string;
  /** Text to highlight inside `name` (case-insensitive, first match). */
  query: string;
}

/** A file name with the matching part of the query highlighted. */
export function HighlightedName({ name, query }: HighlightedNameProps) {
  const theme = useTheme();
  const range = matchRange(name, query);
  return (
    <Text variant="body" numberOfLines={1}>
      {!range ? (
        name
      ) : (
        <>
          {name.slice(0, range[0])}
          <Text variant="body" color={theme.colors.accentInk} style={{ backgroundColor: theme.colors.accentSoft }}>
            {name.slice(range[0], range[1])}
          </Text>
          {name.slice(range[1])}
        </>
      )}
    </Text>
  );
}
