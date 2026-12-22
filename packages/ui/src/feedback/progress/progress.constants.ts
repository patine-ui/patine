import type { Design } from '@/core/theme/theme.types';
import type { ProgressDesign } from './progress.types';

/** iOS and Material 3: a thin 4pt track. The web and brand: an 8px rounded track, as shadcn draws it. */
export const PROGRESS_DESIGN: Record<Design, ProgressDesign> = {
  brand: { height: 8, track: 'fill' },
  ios: { height: 4, track: 'fill' },
  material: { height: 4, track: 'primaryMuted' },
  web: { height: 8, track: 'fill' },
};

/** How much of the track the moving segment covers while indeterminate. */
export const INDETERMINATE_SHARE = 0.4;

/** How much of the ring the turning arc covers, and how long a turn takes, while indeterminate. */
export const CIRCLE_SHARE = 0.25;
export const CIRCLE_TURN_MS = 1000;
export const CIRCLE_SIZE = 48;

/** How long the fill takes to reach a new value, in ms. */
export const PROGRESS_FILL_MS = 250;
