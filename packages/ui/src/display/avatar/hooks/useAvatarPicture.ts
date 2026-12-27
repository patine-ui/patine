import { useEffect, useState } from 'react';
import type { ImageSourcePropType } from 'react-native';

import { FALLBACK_DELAY_MS } from '@/display/avatar/avatar.constants';
import { useImageStatus } from '@/display/image/hooks/useImageStatus';

/** Whether to draw the picture, the fallback or both: the fallback waits a moment, so a quick picture never flashes it. */
export const useAvatarPicture = (source: ImageSourcePropType | undefined) => {
  const { status, handleLoad, handleError } = useImageStatus(source);
  const [slow, setSlow] = useState(false);
  const loading = status === 'loading';
  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => setSlow(true), FALLBACK_DELAY_MS);
    return () => {
      clearTimeout(timer);
      setSlow(false);
    };
  }, [loading]);

  return {
    loaded: status === 'loaded',
    showPicture: status !== 'error',
    showFallback: status === 'error' || (loading && slow),
    handleLoad,
    handleError,
  };
};
