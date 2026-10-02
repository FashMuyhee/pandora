/** What a block in the analyzer mostly holds; picks its colour and legend row. */
export type UsageType = 'photos' | 'videos' | 'apps' | 'documents' | 'audio' | 'archives' | 'data' | 'other';

/** Legend labels per type (AnalyzerMap artboard). */
export const USAGE_LABELS: Record<UsageType, string> = {
  photos: 'Images',
  videos: 'Videos',
  apps: 'Apps',
  documents: 'Documents',
  audio: 'Audio',
  archives: 'Archives',
  data: 'App data',
  other: 'System & other',
};

/** "App data" colour (the design's teal); the rest come from the theme's category colours. */
export const APP_DATA_COLOR = '#6FE0CF';

/** Blocks drawn per level; smaller items fold into one "Other" block. */
export const MAX_BLOCKS = 11;

/** Treemap or donut. */
export type AnalyzerView = 'treemap' | 'sunburst';
