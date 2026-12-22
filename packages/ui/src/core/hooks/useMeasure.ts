import { useCallback } from 'react';
import type { HostInstance } from 'react-native';

import { IS_WEB } from '@/core/core.constants';
import { useDirection, usePlatform } from '@/core/theme/ThemeProvider';
import { type MeasuredView, mirroredError } from '@/core/utils/measure.utils';

interface WindowRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** `measureInWindow` as one box, put right where iOS gets it wrong: inside a right-to-left sideways scroll view. */
export const useMeasure = () => {
  const ios = usePlatform() === 'ios' && !IS_WEB;
  const mirrored = useDirection() === 'rtl' && ios;
  return useCallback(
    (view: HostInstance | null | undefined, onMeasure: (rect: WindowRect) => void) =>
      view?.measureInWindow((x, y, width, height) =>
        onMeasure({
          x: mirrored ? x + mirroredError(view as unknown as MeasuredView) : x,
          y,
          width,
          height,
        })
      ),
    [mirrored]
  );
};
