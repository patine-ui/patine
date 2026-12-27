export const BREADCRUMB_ELLIPSIS = '…';

/** How strong a level above the page is, before a mouse brings it up to the current one's strength. */
export const CRUMB_REST = 0.65;

/** A word in a line of text gives under a press, and never leaves its line. */
export const CRUMB_FEEL = { rise: 0, lift: 0, give: 0.04 } as const;

/** Text links are short; this reaches 44pt above and below. */
export const CRUMB_SLOP = { top: 12, bottom: 12 };
