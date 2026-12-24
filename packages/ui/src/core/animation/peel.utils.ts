import type { PeelOptions } from './peel.types';

/** Where the corner lies while the sheet is flat, from the sheet's top left. */
export const cornerAtRest = ({ width, height, corner, rtl }: Pick<PeelOptions, 'width' | 'height' | 'corner' | 'rtl'>) => {
  'worklet';
  return {
    x: rtl ? 0 : width,
    y: corner === 'top-end' ? 0 : height,
  };
};
