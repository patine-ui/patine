import type { StyleProp, ViewStyle } from 'react-native';

import type { FormProps, ThemableProps } from '@/core/core.types';
import type { SignatureLabels } from '@/core/theme/labels.types';
import type { Theme } from '@/core/theme/theme.types';

export interface SignaturePoint {
  x: number;
  y: number;
}

/** One pen-down-to-pen-up line, in points from the drawing's top left. */
export type SignatureStroke = readonly SignaturePoint[];

export interface SignaturePadProps extends ThemableProps, FormProps {
  /** The strokes drawn. Pair with `onValueChange` to control it; `[]` clears it */
  value?: readonly SignatureStroke[];
  /** The value at first, when it keeps its own state */
  defaultValue?: readonly SignatureStroke[];
  /** A stroke is finished, taken back, or the pad is cleared. Not called when you change `value` */
  onValueChange?: (strokes: SignatureStroke[]) => void;
  /** The pen touches down: e.g. stop a ScrollView around it from scrolling */
  onBegin?: () => void;
  /** The pen lifts */
  onEnd?: () => void;
  /** Default: the theme's text color */
  strokeColor?: string;
  /** The line at an easy pace, in points: it's thicker where the pen is slow and thinner where it's fast. Default: 3 */
  strokeWidth?: number;
  /** The drawing's height; the row of buttons is under it. Default: 200 */
  height?: number;
  /** A Clear button under the drawing, for once something's drawn. Default: true */
  showClear?: boolean;
  /** An Undo button beside it, which takes back the last stroke. Default: true */
  showUndo?: boolean;
  /** Dims it and ignores input. Default: false */
  disabled?: boolean;
  /** Its built-in text, for translation */
  labels?: Partial<SignatureLabels>;
  /** The outer view, for layout */
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export interface SignatureLook {
  fill: keyof Theme['colors'];
  borderColor: keyof Theme['colors'];
  radius: keyof Theme['radius'];
}

/** A short piece of ink: a line with round ends, as thick as the pen was slow. */
export interface InkLine {
  from: SignaturePoint;
  to: SignaturePoint;
  width: number;
}

/** A drawn segment: a rounded bar from one point to the next. */
export interface SegmentBox {
  left: number;
  top: number;
  width: number;
  height: number;
  angle: number;
}

export interface SvgOptions {
  width: number;
  height: number;
  /** Default: '#000000' */
  color?: string;
  /** Default: 3 */
  strokeWidth?: number;
  /** Default: none (transparent) */
  backgroundColor?: string;
}

export type { SignatureLabels } from '@/core/theme/labels.types';
