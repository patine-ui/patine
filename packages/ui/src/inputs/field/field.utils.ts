import { KEY } from '@/core/a11y/a11y.constants';
import { clamp, stepDecimals } from '@/core/utils/track.utils';
import { PAGE_STEPS, ROLLING_TEXT } from './field.constants';
import type { NumberRange } from './field.types';

/** Keeps a value within the range, rounded to the step's decimals. */
export const clampValue = (value: number, { min = Number.NEGATIVE_INFINITY, max = Number.POSITIVE_INFINITY, step = 1 }: NumberRange) =>
  Number(clamp(value, min, max).toFixed(stepDecimals(step)));

/** The value `steps` up, or down when negative, within the range. An empty field starts from `min`, or 0. */
export const stepValue = (value: number | null, steps: number, range: NumberRange) => {
  const step = range.step ?? 1;
  if (value === null) return clampValue(range.min ?? 0, range);
  return clampValue(value + steps * step, range);
};

/** Whether stepping that way would change the value. */
export const canStep = (value: number | null, direction: 1 | -1, range: NumberRange) =>
  value === null || stepValue(value, direction, range) !== value;

/** Whether the next step down is the last one, onto `min`. */
export const isLastStep = (value: number, range: NumberRange) =>
  canStep(value, -1, range) && !canStep(stepValue(value, -1, range), -1, range);

/** What each key of a spin button does in a number field. Home and End stay the caret's where there's no `min` or `max` to go to. */
export const getFieldKeys = (
  field: { step: (steps: number) => void; jump: (to: number) => void },
  { min, max }: NumberRange
): Record<string, (() => void) | undefined> => ({
  [KEY.up]: () => field.step(1),
  [KEY.down]: () => field.step(-1),
  [KEY.pageUp]: () => field.step(PAGE_STEPS),
  [KEY.pageDown]: () => field.step(-PAGE_STEPS),
  [KEY.home]: min === undefined ? undefined : () => field.jump(min),
  [KEY.end]: max === undefined ? undefined : () => field.jump(max),
});

/** Whether a value's text can roll digit by digit, rather than change at once. */
export const canRoll = (text: string) => ROLLING_TEXT.test(text) && /\d/.test(text);

/**
 * The number typed in a field: commas as decimal points are fine, spaces and grouping are dropped. Empty text is null;
 * text that isn't a number gives `fallback`, so a typo puts back the last value.
 */
export const parseNumber = (text: string, fallback: number | null): number | null => {
  const trimmed = text.trim();
  if (trimmed === '') return null;
  const normalized = trimmed
    .replace(/[\s_]/g, '')
    .replace(/,(?=\d{1,2}$)/, '.')
    .replace(/,/g, '');
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : fallback;
};
