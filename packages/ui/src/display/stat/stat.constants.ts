import type { StatLook } from './stat.types';

export const TREND = {
  up: 'up',
  down: 'down',
  neutral: 'neutral',
} as const;

export const TREND_ARROW = { up: '↑', down: '↓', neutral: '→' } as const;

export const STAT_LOOK: StatLook = { valueSize: '2xl', valueWeight: 'semibold' };

/** The longest figure drawn digit by digit: a longer one may have to wrap, which only text can. */
export const ROLL_MAX = 14;

/** The spoken word for each trend. */
export const TREND_WORD = { up: 'up', down: 'down', neutral: 'unchanged' } as const;
