import { useEffect, useRef, useState } from 'react';

import { useFeedback } from '@/core/feedback/FeedbackScope';
import { CROP_LOOK } from '@/inputs/photocrop/photocrop.constants';
import { withSize } from '@/inputs/photocrop/photocrop.size.utils';
import type { CropRect, CropShape, PhotoCropProps, PhotoSource, SizedPhoto } from '@/inputs/photocrop/photocrop.types';
import { cutFile } from '@/inputs/photocrop/photocrop.web.utils';

/** The picture with its size, and what Use does: the cut, with its file where one can be made. */
export const useCut = (source: PhotoSource, onUse: PhotoCropProps['onUse'], maxSize: number = CROP_LOOK.maxSize) => {
  const { giveFeedback } = useFeedback();
  const [read, setRead] = useState<{ uri: string; photo?: SizedPhoto }>();
  const [busy, setBusy] = useState(false);
  const latest = useRef(source);
  latest.current = source;

  const { uri } = source;
  useEffect(() => {
    let gone = false;
    withSize(latest.current).then(
      (photo) => !gone && setRead({ uri, photo }),
      () => !gone && setRead({ uri })
    );
    return () => {
      gone = true;
    };
  }, [uri]);

  const current = read?.uri === uri ? read : undefined;
  return {
    photo: current?.photo,
    failed: !!current && !current.photo,
    busy,
    use: async (cut: { shape: CropShape; crop: CropRect; turn: number }) => {
      const photo = current?.photo;
      if (!photo || busy) return;
      setBusy(true);
      giveFeedback('drop');
      const file = await cutFile(photo.uri, cut.crop, cut.turn, maxSize);
      setBusy(false);
      onUse({
        source: photo,
        ...cut,
        file,
      });
    },
  };
};
