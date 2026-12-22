import type { Theme } from '@/core/theme/theme.types';
import { BUTTON_STATUS, BUTTON_VARIANT, ICON_BUTTON_SIDE, MARK_STROKE, type MARK_STROKES } from './button.constants';
import type { ButtonColors, ButtonDesign, ButtonSize, ButtonStatus, ButtonVariant } from './button.types';

type MarkStroke = (typeof MARK_STROKES)[keyof typeof MARK_STROKES][number];

const TRANSPARENT = 'transparent';

/** Fill, text and border colors for a variant. */
export const getButtonColors = (colors: Theme['colors'], variant: ButtonVariant): ButtonColors => {
  switch (variant) {
    case BUTTON_VARIANT.secondary:
      return {
        background: colors.fill,
        text: colors.text,
        border: TRANSPARENT,
      };
    case BUTTON_VARIANT.outline:
      return {
        background: TRANSPARENT,
        text: colors.text,
        border: colors.border,
      };
    case BUTTON_VARIANT.ghost:
      return {
        background: TRANSPARENT,
        text: colors.text,
        border: TRANSPARENT,
      };
    case BUTTON_VARIANT.destructive:
      return {
        background: colors.danger,
        text: colors.onDanger,
        border: TRANSPARENT,
      };
    case BUTTON_VARIANT.link:
      return {
        background: TRANSPARENT,
        text: colors.primary,
        border: TRANSPARENT,
      };
    default:
      return {
        background: colors.primary,
        text: colors.onPrimary,
        border: TRANSPARENT,
      };
  }
};

/** Filled with a strong color, rather than quiet or see-through. */
export const isFilledVariant = (variant: ButtonVariant) => variant === BUTTON_VARIANT.default || variant === BUTTON_VARIANT.destructive;

/** The check's and the cross's color: green and red where the button has no strong fill of its own, else the label's color. */
export const getMarkColors = (colors: Theme['colors'], variant: ButtonVariant, text: string) => {
  const filled = isFilledVariant(variant);
  return {
    success: filled ? text : colors.success,
    error: filled ? text : colors.danger,
  };
};

export const isFinished = (status: ButtonStatus | undefined): status is 'success' | 'error' =>
  status === BUTTON_STATUS.success || status === BUTTON_STATUS.error;

/** What a button with this status draws: a finished one that has been seen is a button again. */
export const getShownStatus = (status: ButtonStatus | undefined, seen: ButtonStatus | undefined): ButtonStatus =>
  !status || (isFinished(status) && seen === status) ? BUTTON_STATUS.idle : status;

/** A mark's stroke as a bar that turns and grows about its start. */
export const strokeStyle = ({ x, y, length }: MarkStroke, color: string) => ({
  position: 'absolute' as const,
  left: x,
  top: y - MARK_STROKE / 2,
  width: length,
  height: MARK_STROKE,
  borderRadius: MARK_STROKE / 2,
  backgroundColor: color,
  transformOrigin: 'left center',
});

/** Ghost and link buttons sit flat on the surface; the others take the design's lift. */
export const isRaisedVariant = (variant: ButtonVariant) => variant !== BUTTON_VARIANT.ghost && variant !== BUTTON_VARIANT.link;

/** The text size an icon size matches in height, or null for a text size. */
export const iconSideOf = (size: ButtonSize) => (size in ICON_BUTTON_SIDE ? ICON_BUTTON_SIDE[size as keyof typeof ICON_BUTTON_SIDE] : null);

/** Height and side padding for a size. An icon button is a square as tall as its text size. */
export const getButtonBox = (design: ButtonDesign, size: ButtonSize) => {
  const square = iconSideOf(size);
  if (square) {
    const side = design.heights[square];
    return {
      height: side,
      width: side,
      paddingHorizontal: 0,
    };
  }
  return {
    height: design.heights[size as keyof typeof design.heights],
    width: undefined,
    paddingHorizontal: design.paddingX[size as keyof typeof design.paddingX],
  };
};
