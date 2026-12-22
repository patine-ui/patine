import type { SheetMotionOptions } from './animation.types';

/** How strong the backdrop is with the sheet `shift` points below its highest place. */
export const dimAt = (shift: number, { top, low, bottom, strength }: SheetMotionOptions['dim']) => {
  'worklet';
  if (shift <= top) return 1;
  if (shift >= bottom) return 0;
  if (low <= top) return (bottom - shift) / (bottom - top);
  return shift < low ? 1 - ((1 - strength) * (shift - top)) / (low - top) : (strength * (bottom - shift)) / (bottom - low);
};
