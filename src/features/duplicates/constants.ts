/** Files smaller than this (bytes) aren't scanned: icons and thumbnails would drown the list. */
export const DUPLICATE_MIN_BYTES = 100_000;

/** How often a running scan is polled, in ms. */
export const SCAN_POLL_MS = 250;

/** Type chips, in order. */
export const DUPLICATE_KINDS = ['Photos', 'Videos', 'Docs', 'Other'] as const;
