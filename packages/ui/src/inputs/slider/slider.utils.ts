import { MIN_TOUCH_TARGET } from '@/core/a11y/a11y.constants';
import { clamp, roundTo, stepDecimals } from '@/core/utils/track.utils';
import {
  CONTINUOUS_DECIMALS,
  CONTINUOUS_STEP_FRACTION,
  MARK_LABEL_BOX_WIDTH,
  MIN_MARK_SPACING,
  VALUE_LABEL_BOX_WIDTH,
  VALUE_LABEL_GAP,
} from './slider.constants';
import type { MarkOptions, SliderMark, SliderMarkInput, SliderMarkLabel, SliderRange } from './slider.types';

const decimalsOf = (step: number) => (step > 0 ? stepDecimals(step) : CONTINUOUS_DECIMALS);

/** The value in range, on the nearest step counted from `min`. */
export const snapValue = (value: number, min: number, max: number, step: number) => {
  const snapped = step > 0 ? min + Math.round((value - min) / step) * step : value;
  return clamp(roundTo(snapped, decimalsOf(step)), min, max);
};

export const valueToFraction = (value: number, min: number, max: number) => (max > min ? clamp((value - min) / (max - min), 0, 1) : 0);

export const fractionToValue = (fraction: number, min: number, max: number, step: number) =>
  snapValue(min + fraction * (max - min), min, max, step);

/** How far an arrow key or a screen reader's step moves: one step, or a hundredth of a continuous range. */
export const getKeyStep = (min: number, max: number, step: number) => (step > 0 ? step : (max - min) * CONTINUOUS_STEP_FRACTION);

/** A thumb's center, px from the track's start: `inset` in from either end, where it stops. */
export const getThumbOffset = (fraction: number, width: number, inset: number) => inset + fraction * Math.max(0, width - 2 * inset);

/** The thumb a touch at `fraction` grabs: the nearest, or on a tie (thumbs stacked) the one on the touch's side. */
export const nearestThumb = (fractions: readonly number[], fraction: number) => {
  'worklet';
  const [first = 0, second] = fractions;
  if (second === undefined) return 0;
  const [toFirst, toSecond] = [Math.abs(first - fraction), Math.abs(second - fraction)];
  return toSecond < toFirst || (toSecond === toFirst && fraction >= second) ? 1 : 0;
};

/** Moves one thumb, kept between its neighbors so a range's start never passes its end. */
export const moveThumb = (values: readonly number[], index: number, next: number) =>
  values.map((v, i) => (i === index ? clamp(next, values[index - 1] ?? -Infinity, values[index + 1] ?? Infinity) : v));

export const sameValues = (a: readonly number[], b: readonly number[]) => a.length === b.length && a.every((v, i) => v === b[i]);

/** The thumbs' values from a single value or a range, kept in range and in order. */
export const toThumbValues = (value: number | SliderRange, min: number, max: number) =>
  (Array.isArray(value) ? [...value].sort((a, b) => a - b) : [value]).map((v) => clamp(v, min, max));

export const formatSliderValue = (value: number, step: number) => String(roundTo(value, decimalsOf(step)));

const isActiveAt = (x: number, thumbs: readonly number[], range: boolean) =>
  range ? x >= (thumbs[0] ?? 0) && x <= (thumbs[1] ?? 0) : x <= (thumbs[0] ?? 0);

/** Dots on the track: one per step with `showSteps` (unless they'd run together), or the `marks`. None under a thumb's center. */
export const getMarks = ({ min, max, step, width, inset, thumbs, range, showSteps, custom }: MarkOptions): SliderMark[] => {
  const count = step > 0 ? Math.floor((max - min) / step) : 0;
  const steps = showSteps && count > 0 && (width - 2 * inset) / count >= MIN_MARK_SPACING;
  const stepFractions = () => Array.from({ length: count + 1 }, (_, i) => (i * step) / (max - min));
  const fractions = custom.length > 0 ? custom : steps ? stepFractions() : [];
  return fractions
    .map((f) => {
      const x = getThumbOffset(f, width, inset);
      return {
        key: String(f),
        x,
        active: isActiveAt(x, thumbs, range),
      };
    })
    .filter((mark) => !thumbs.includes(mark.x));
};

/** The `marks` prop as `{ value, label }`, in range and in order. */
export const normalizeMarks = (marks: ReadonlyArray<number | SliderMarkInput>, min: number, max: number) =>
  marks
    .map((mark) => (typeof mark === 'number' ? { value: mark } : mark))
    .filter((mark) => mark.value >= min && mark.value <= max)
    .sort((a, b) => a.value - b.value);

/** The mark nearest `value`, or `value` itself without marks. */
export const nearestMark = (value: number, marks: readonly number[]) =>
  marks.reduce((best, mark) => (Math.abs(mark - value) < Math.abs(best - value) ? mark : best), marks[0] ?? value);

/** The next mark up (1) or down (-1) from `value`, or `value` at the last one. */
export const stepToMark = (value: number, marks: readonly number[], direction: 1 | -1) =>
  (direction > 0 ? marks.find((mark) => mark > value) : [...marks].reverse().find((mark) => mark < value)) ?? value;

/** The marks that have a label, placed like the thumbs; a label is active inside the filled part of the track. */
export const getMarkLabels = (
  marks: readonly SliderMarkInput[],
  { min, max, width, inset, thumbs, range }: Pick<MarkOptions, 'min' | 'max' | 'width' | 'inset' | 'thumbs' | 'range'>
): SliderMarkLabel[] =>
  marks.flatMap(({ value, label }) => {
    if (!label) return [];
    const x = getThumbOffset((value - min) / (max - min), width, inset);
    return [
      {
        key: String(value),
        x,
        label,
        active: isActiveAt(x, thumbs, range),
      },
    ];
  });

/** A thumb's box with its value at the track's start: `inset` in, centered in the 44pt touch area. */
export const getThumbBox = (inset: number, width: number, height: number) => ({
  start: inset - width / 2,
  top: (MIN_TOUCH_TARGET - height) / 2,
  width,
  height,
  borderRadius: width / 2,
});

/** The rail, centered in the 44pt touch area. */
export const getRailBox = (trackHeight: number) => ({
  top: (MIN_TOUCH_TARGET - trackHeight) / 2,
  height: trackHeight,
  borderRadius: trackHeight / 2,
});

/** A step mark, centered on the track. */
export const getMarkBox = (x: number, size: number, trackHeight: number) => ({
  start: x - size / 2,
  top: (trackHeight - size) / 2,
  width: size,
  height: size,
  borderRadius: size / 2,
});

/** The value bubble, centered over its thumb with the value at the track's start. */
export const getValueLabelPlace = (inset: number, thumbHeight: number) => ({
  start: inset - VALUE_LABEL_BOX_WIDTH / 2,
  bottom: (MIN_TOUCH_TARGET + thumbHeight) / 2 + VALUE_LABEL_GAP,
});

/** A mark's label, centered under it. */
export const getMarkLabelPlace = (x: number) => ({ start: x - MARK_LABEL_BOX_WIDTH / 2 });
