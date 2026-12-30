import { useRef, useState } from 'react';
import type { LayoutChangeEvent } from 'react-native';

import { adjustableProps } from '@/core/a11y/adjustable.utils';
import { useFeedback } from '@/core/feedback/FeedbackScope';
import { useControllableState } from '@/core/hooks/useControllableState';
import { useDirection, useLabels, useTheme } from '@/core/theme/ThemeProvider';
import {
  DEFAULT_SLIDER_MAX,
  DEFAULT_SLIDER_MIN,
  DEFAULT_SLIDER_STEP,
  PAGE_FRACTION,
  SLIDER_LOOK,
  SLIDER_VALUE_LABEL,
} from '@/inputs/slider/slider.constants';
import type { SliderProps, SliderRange, SliderThumbState } from '@/inputs/slider/slider.types';
import {
  formatSliderValue,
  getKeyStep,
  getMarkLabels,
  getMarks,
  getThumbOffset,
  moveThumb,
  nearestMark,
  normalizeMarks,
  sameValues,
  snapValue,
  stepToMark,
  toThumbValues,
  valueToFraction,
} from '@/inputs/slider/slider.utils';
import { useSliderDrag } from './useSliderDrag';

/**
 * The slider's value, held while dragging and committed on release, and where everything sits on the track.
 * `onValueChanging` fires on each step of a drag; `onValueChange` once the finger lifts, or on a key or screen-reader step.
 */
export const useSlider = (props: SliderProps) => {
  const { giveFeedback, giveTick } = useFeedback();
  const rtl = useDirection() === 'rtl';
  const words = useLabels();
  const theme = useTheme(props.theme);
  const { min = DEFAULT_SLIDER_MIN, max = DEFAULT_SLIDER_MAX, step = DEFAULT_SLIDER_STEP, disabled = false, showSteps = false } = props;
  const look = SLIDER_LOOK;
  const range = !!props.range;
  const format = props.formatValue ?? ((v: number) => formatSliderValue(v, step));
  const report = (values: number[]) => (range ? (values as SliderRange) : (values[0] ?? min));
  const marks = normalizeMarks(props.marks ?? [], min, max);
  const markValues = marks.map((mark) => mark.value);
  const onMarks = !!props.snapToMarks && markValues.length > 0;
  const snap = (value: number) => (onMarks ? nearestMark(value, markValues) : snapValue(value, min, max, step));

  const [committed, commit, , reset] = useControllableState<number[]>(
    props.value === undefined ? undefined : toThumbValues(props.value, min, max),
    () => toThumbValues(props.defaultValue ?? (range ? [min, max] : min), min, max),
    (next) => (props.onValueChange as ((value: number | SliderRange) => void) | undefined)?.(report(next))
  );
  const [drag, setDrag] = useState<number[] | null>(null);
  const [dragging, setDragging] = useState<number | null>(null);
  const [width, setWidth] = useState(0);
  // The drag reads these between renders, so a fast one never works from a stale value.
  const live = useRef({ drag: null as number[] | null, thumb: 0 });
  const values = drag ?? committed;
  const inset = look.thumbWidth / 2;

  const tick = (at = min) => giveTick(valueToFraction(at, min, max));

  const touch = useSliderDrag({
    fractions: values.map((v) => valueToFraction(v, min, max)),
    width,
    inset,
    rtl,
    disabled,
    theme,
    onGrab: (thumb) => {
      live.current = { drag: null, thumb };
      setDragging(thumb);
    },
    onDrag: (fraction) => {
      const from = live.current.drag ?? committed;
      const next = moveThumb(from, live.current.thumb, snap(min + fraction * (max - min)));
      if (sameValues(next, from)) return;
      live.current.drag = next;
      tick(next[live.current.thumb]);
      setDrag(next);
      (props.onValueChanging as ((value: number | SliderRange) => void) | undefined)?.(report(next));
    },
    onEnd: () => {
      const next = live.current.drag;
      live.current.drag = null;
      setDrag(null);
      setDragging(null);
      if (!next || sameValues(next, committed)) return;
      commit(next);
      // On a mark or against an end, it clicks into place.
      const landed = next[live.current.thumb];
      if (landed === min || landed === max || markValues.some((mark) => mark === landed)) giveFeedback('detent');
    },
  });

  const setThumb = (index: number, value: number) => {
    const next = moveThumb(committed, index, snap(value));
    if (sameValues(next, committed)) return;
    commit(next);
    tick(next[index]);
  };
  const keyStep = getKeyStep(min, max, step);
  const pageStep = Math.max(keyStep, (max - min) * PAGE_FRACTION);
  const stepFrom = (value: number, direction: 1 | -1, by: number) =>
    onMarks ? stepToMark(value, markValues, direction) : value + direction * by;
  const valueLabel = props.valueLabel ?? SLIDER_VALUE_LABEL.never;
  const thumbLabels = props.range ? (props.thumbLabels ?? words.slider.thumbs) : [];

  const offsets = values.map((v) => getThumbOffset(valueToFraction(v, min, max), width, inset));
  const thumbs: SliderThumbState[] = values.map((value, i) => ({
    key: String(i),
    at: i === 1 ? touch.at.second : touch.at.first,
    held: i === 1 ? touch.held.second : touch.held.first,
    showValueLabel: valueLabel === SLIDER_VALUE_LABEL.always || (valueLabel === SLIDER_VALUE_LABEL.drag && dragging === i),
    valueText: format(value),
    adjustable: adjustableProps({
      label: thumbLabels[i] ?? props['aria-label'],
      valueText: format(value),
      now: value,
      min,
      max,
      disabled,
      onStep: (direction) => setThumb(i, stepFrom(value, direction, keyStep)),
      onPage: (direction) => setThumb(i, stepFrom(value, direction, pageStep)),
      onMin: () => setThumb(i, min),
      onMax: () => setThumb(i, max),
    }),
  }));

  return {
    form: { value: () => committed.map(String).join('/'), onReset: reset },
    geometry: {
      look,
      span: touch.span,
      inset,
      rtl,
    },
    thumbs,
    fill: range ? { from: touch.at.first, to: touch.at.second } : { to: touch.at.first },
    touch,
    marks: getMarks({
      min,
      max,
      step,
      width,
      inset,
      thumbs: offsets,
      range,
      showSteps,
      custom: markValues.map((v) => valueToFraction(v, min, max)),
    }),
    markLabels: getMarkLabels(marks, { min, max, width, inset, thumbs: offsets, range }),
    reserveValueLabel: valueLabel === SLIDER_VALUE_LABEL.always,
    onLayout: (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width),
  };
};
