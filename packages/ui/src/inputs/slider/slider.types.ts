import type React from 'react';
import type { HostInstance, StyleProp, ViewStyle } from 'react-native';

import type { SharedValue } from 'react-native-reanimated';

import type { SlotStyles, ThemableProps, Theme } from '@/core';
import type { adjustableProps } from '@/core/a11y/adjustable.utils';
import type { DragGesture } from '@/core/animation/animation.types';
import type { FormNameProps, ValueOf } from '@/core/core.types';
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
  inactiveTrack: keyof Theme['colors'];
  markSize: number;
}

export type SliderSlot = 'container' | 'track' | 'activeTrack' | 'thumb' | 'mark' | 'markLabel' | 'valueLabel' | 'valueLabelText';

/** A range slider's value: its start and end. */
export type SliderRange = [number, number];

interface SliderBaseProps extends ThemableProps, FormNameProps {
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
  /** The thumbs' centers, px from the start */
  thumbs: number[];
  range: boolean;
  showSteps: boolean;
  /** The `marks` prop's fractions; they replace the steps */
  custom: number[];
}

export interface SliderThumbState {
  key: string;
  /** Where it is, 0 to 1 of the way, and whether it's held, on the UI thread */
  at: SharedValue<number>;
  held: SharedValue<number>;
  showValueLabel: boolean;
  valueText: string;
  adjustable: ReturnType<typeof adjustableProps>;
}

/** What the drawn parts of a slider share. */
export interface SliderGeometry {
  look: SliderLook;
  /** How far a thumb goes, in points */
  span: number;
  /** Where its center stops, in from either end */
  inset: number;
  rtl: boolean;
}

export interface SliderDragOptions extends Pick<SliderGeometry, 'inset' | 'rtl'> {
  /** The thumbs' values, 0 to 1 */
  fractions: number[];
  /** The track's, in points */
  width: number;
  disabled: boolean;
  theme: Theme;
  onGrab: (thumb: number) => void;
  /** Where the finger has the thumb, 0 to 1 */
  onDrag: (fraction: number) => void;
  onEnd: () => void;
}

/** What `useSliderDrag` hands the slider. Named so the build can emit the hook returning it. */
export interface SliderDrag {
  /** The track's touch area */
  node: React.RefObject<HostInstance | null>;
  gesture: DragGesture;
  /** How far a thumb goes, in points */
  span: number;
  at: { first: SharedValue<number>; second: SharedValue<number> };
  held: { first: SharedValue<number>; second: SharedValue<number> };
  hover: SharedValue<number>;
  hoverHandlers: { onPointerEnter: () => void; onPointerLeave: () => void };
}

interface SliderPartProps {
  geometry: SliderGeometry;
  theme: Theme;
  slots?: SlotStyles<SliderSlot>;
}

export interface SliderThumbProps extends SliderPartProps {
  thumb: SliderThumbState;
  /** The only one: the track answers the keys and the screen reader for it */
  alone: boolean;
  /** The keyboard is on the track */
  ringed: boolean;
  hover: SharedValue<number>;
  testID?: string;
}

export interface SliderTrackProps extends SliderPartProps {
  /** The filled part's ends, 0 to 1. `from` is a range's first thumb */
  to: SharedValue<number>;
  from?: SharedValue<number>;
  marks: SliderMark[];
}

export interface ValueLabelProps extends SliderPartProps {
  thumb: SliderThumbState;
}
