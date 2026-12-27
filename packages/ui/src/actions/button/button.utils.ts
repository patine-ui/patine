import type { Theme } from '@/core/theme/theme.types';
import { BUTTON_STATUS, BUTTON_VARIANT, ICON_BUTTON_SIDE, MARK_STROKE, type MARK_STROKES } from './button.constants';
import type { ButtonColors, ButtonLook, ButtonSize, ButtonStatus, ButtonVariant } from './button.types';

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
        text: colors.text,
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

/** A mark's stroke at another weight, on the same line: its round ends grow about their own middles, so the check's elbow holds. */
export const weighStroke = ({ x, y, length, angle }: MarkStroke, weight: number) => {
  const more = (weight - MARK_STROKE) / 2;
  const turn = (angle * Math.PI) / 180;
  return {
    x: x - more * Math.cos(turn),
    y: y - more * Math.sin(turn) - weight / 2,
    length: length + 2 * more,
  };
};

/** A mark's stroke as a bar that turns and grows about its start; `useStrokeStyle` takes it to its place. */
export const strokeStyle = (length: number, weight: number, color: string) => ({
  position: 'absolute' as const,
  left: 0,
  top: 0,
  width: length,
  height: weight,
  borderRadius: weight / 2,
  backgroundColor: color,
  transformOrigin: 'left center',
});

/** Ghost and link buttons sit flat on the surface; the others are lifted. */
export const isRaisedVariant = (variant: ButtonVariant) => variant !== BUTTON_VARIANT.ghost && variant !== BUTTON_VARIANT.link;

/** The text size an icon size matches in height, or null for a text size. */
export const iconSideOf = (size: ButtonSize) => (size in ICON_BUTTON_SIDE ? ICON_BUTTON_SIDE[size as keyof typeof ICON_BUTTON_SIDE] : null);

/** A filled button has a face for the light to fall on; an outlined one hasn't. */
export const isReliefVariant = (variant: ButtonVariant) => isRaisedVariant(variant) && variant !== BUTTON_VARIANT.outline;

/** The round ground of the icon before a label, and how far it stands from the button's start: as far as from its top. */
export const getSocket = (look: ButtonLook, size: ButtonSize, variant: ButtonVariant) => {
  if (iconSideOf(size) || !isRaisedVariant(variant)) return undefined;
  const side = look.sockets[size as keyof typeof look.sockets];
  return {
    box: { width: side, height: side },
    button: { paddingStart: (look.heights[size as keyof typeof look.heights] - side) / 2 - 1 },
  };
};

/** Height and side padding for a size. An icon button is a square as tall as its text size. */
export const getButtonBox = (look: ButtonLook, size: ButtonSize) => {
  const square = iconSideOf(size);
  if (square) {
    const side = look.heights[square];
    return {
      height: side,
      width: side,
      paddingHorizontal: 0,
    };
  }
  return {
    height: look.heights[size as keyof typeof look.heights],
    width: undefined,
    paddingHorizontal: look.paddingX[size as keyof typeof look.paddingX],
  };
};
