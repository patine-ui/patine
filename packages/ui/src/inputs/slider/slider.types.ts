import type React from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

import type { SlotStyles, ThemableProps, Theme } from '@/core';
import type { adjustableProps } from '@/core/a11y/adjustable.utils';
import type { ValueOf } from '@/core/core.types';
import type { SLIDER_VALUE_LABEL } from './slider.constants';

/** When the value bubble shows: `never`, `drag` (while dragging) or `always`. */
export type SliderValueLabel = ValueOf<typeof SLIDER_VALUE_LABEL>;

/** A mark on the track, with an optional label under it. */
export interface SliderMarkInput {
  value: number;
  label?: string;
}

/** How the slider is drawn. */
export interface SliderLook {
  thumbWidth: number;
  thumbHeight: number;
  trackHeight: number;
  /** The track's corners beside a thumb; its outer ends are fully round */
  innerRadius: number;
  inactiveTrack: keyof Theme['colors'];
  markSize: number;
}

export type SliderSlot = 'container' | 'track' | 'activeTrack' | 'thumb' | 'mark' | 'markLabel' | 'valueLabel' | 'valueLabelText';

/** A range slider's value: its start and end. */
export type SliderRange = [number, number];

interface SliderBaseProps extends ThemableProps {
  /** Default: 0 */
  min?: number;
  /** Default: 100 */
  max?: number;
  /** The value moves in steps this big; 0 for any value. Default: 1 */
  step?: number;
  disabled?: boolean;
  /** A dot at each step, when they're far enough apart to tell apart. Default: false */
  showSteps?: boolean;
  /** Marks on the track at these values; give one a `label` to write it under the track */
  marks?: ReadonlyArray<number | SliderMarkInput>;
  /** Only the `marks` can be picked: dragging and keys jump between them. Default: false */
  snapToMarks?: boolean;
  /** A bubble with the value over the thumb: 'never', 'drag' (while dragging) or 'always'. Default: 'never' */
  valueLabel?: SliderValueLabel;
  /** The value as text, for the bubble and screen readers. Default: the number, with the step's decimals */
  formatValue?: (value: number) => string;
  /** Before the track, like iOS's quiet speaker beside the volume slider */
  minimumIcon?: React.ReactNode;
  /** After the track */
  maximumIcon?: React.ReactNode;
  'aria-label'?: string;
  style?: StyleProp<ViewStyle>;
  styles?: SlotStyles<SliderSlot>;
  testID?: string;
}

export interface SingleSliderProps extends SliderBaseProps {
  range?: false;
  /** The value, when you control it */
  value?: number;
  /** Default: `min` */
  defaultValue?: number;
  /** Once the user lets go on a new value, or steps it with a key or a screen reader */
  onValueChange?: (value: number) => void;
  /** On every step while dragging, for haptics and live previews */
  onValueChanging?: (value: number) => void;
}

export interface RangeSliderProps extends SliderBaseProps {
  /** Two thumbs: the value is `[start, end]` */
  range: true;
  /** The value, when you control it */
  value?: SliderRange;
  /** Default: `[min, max]` */
  defaultValue?: SliderRange;
  /** Called when the user changes the value; never when `value` changes from your code */
  onValueChange?: (value: SliderRange) => void;
  onValueChanging?: (value: SliderRange) => void;
  /** What screen readers call the two thumbs. Default: ['Minimum', 'Maximum'] */
  thumbLabels?: [string, string];
}

export type SliderProps = SingleSliderProps | RangeSliderProps;

/** A piece of the track between its ends and the thumbs, in px from the start. */
export interface TrackSegment {
  key: string;
  start: number;
  end: number;
  active: boolean;
  /** Starts at the track's start rather than beside a thumb */
  outerStart: boolean;
  outerEnd: boolean;
}

export interface SliderMark {
  key: string;
  /** px from the start */
  x: number;
  active: boolean;
}

export interface SliderMarkLabel extends SliderMark {
  label: string;
}

export interface MarkLabelsProps {
  labels: SliderMarkLabel[];
  slots?: SlotStyles<SliderSlot>;
}

export interface MarkOptions {
  min: number;
  max: number;
  step: number;
  width: number;
  inset: number;
  /** The thumbs' centres, px from the start */
  thumbs: number[];
  range: boolean;
  showSteps: boolean;
  /** The `marks` prop's fractions; they replace the steps */
  custom: number[];
}

export interface SliderThumbState {
  key: string;
  /** px from the start */
  x: number;
  width: number;
  dragging: boolean;
  showValueLabel: boolean;
  valueText: string;
  adjustable: ReturnType<typeof adjustableProps>;
}

export interface SliderThumbProps {
  thumb: SliderThumbState;
  look: SliderLook;
  theme: Theme;
  slots?: SlotStyles<SliderSlot>;
  testID?: string;
}

export interface SliderTrackProps {
  segments: TrackSegment[];
  marks: SliderMark[];
  look: SliderLook;
  theme: Theme;
  slots?: SlotStyles<SliderSlot>;
}

export interface ValueLabelProps {
  x: number;
  text: string;
  look: SliderLook;
  theme: Theme;
  slots?: SlotStyles<SliderSlot>;
}
