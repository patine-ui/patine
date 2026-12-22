import type { StatLook } from './stat.types';

export const TREND = {
  up: 'up',
  down: 'down',
  neutral: 'neutral',
} as const;

export const TREND_ARROW = { up: '↑', down: '↓', neutral: '→' } as const;

export const STAT_LOOK: StatLook = { valueSize: '2xl', valueWeight: 'semibold' };

/** The spoken word for each trend. */
export const TREND_WORD = { up: 'up', down: 'down', neutral: 'unchanged' } as const;
