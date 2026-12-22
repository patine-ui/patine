import { MAX_FONT_SCALE } from '@/core/a11y/a11y.constants';
import { clamp } from '@/core/utils/track.utils';
import { PAGINATION_LOOK } from './pagination.constants';
import type { PageGrid, PageItem } from './pagination.types';

const range = (from: number, to: number) => Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);

/**
 * The pages to draw: both ends, the current page with its siblings, and an ellipsis for each gap, as MUI and shadcn do.
 * The count stays the same as the page moves, so the buttons don't jump about. A gap of one page shows the page instead.
 */
export const getPageItems = (page: number, count: number, siblings = 1, boundaries = 1): PageItem[] => {
  const start = range(1, Math.min(boundaries, count));
  const end = range(Math.max(count - boundaries + 1, boundaries + 1), count);
  const siblingsStart = Math.max(Math.min(page - siblings, count - boundaries - siblings * 2 - 1), boundaries + 2);
  const siblingsEnd = clamp(page + siblings, boundaries + siblings * 2 + 2, (end[0] ?? count + 1) - 2);
  return [
    ...start,
    ...(siblingsStart > boundaries + 2 ? (['start-ellipsis'] as const) : boundaries + 1 < count - boundaries ? [boundaries + 1] : []),
    ...range(siblingsStart, siblingsEnd),
    ...(siblingsEnd < count - boundaries - 1 ? (['end-ellipsis'] as const) : count - boundaries > boundaries ? [count - boundaries] : []),
    ...end,
  ];
};

/** A page kept between 1 and the count. */
export const clampPage = (page: number, count: number) => clamp(Math.round(page), 1, Math.max(1, count));

/** How wide every page is: a square, or wider when the last page's number needs it at this font scale. */
export const getPageWidth = (count: number, fontScale: number) => {
  const { side, digit, padding } = PAGINATION_LOOK;
  return Math.max(side, Math.ceil(String(count).length * digit * Math.min(fontScale, MAX_FONT_SCALE) + padding));
};

/** Where the page at `index` stands, from the left, on the row it wrapped to. */
export const getPagePlace = (index: number, { room, width, height, gap, rtl }: PageGrid) => {
  // A rounded width mustn't cost the last page of a row its place.
  const across = Math.max(1, Math.floor((room + gap + 1) / (width + gap)));
  const start = (index % across) * (width + gap);
  return {
    left: rtl ? room - start - width : start,
    top: Math.floor(index / across) * (height + gap),
  };
};
