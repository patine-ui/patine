import { useEffect, useRef, useState } from 'react';

import { announce } from '@/core/a11y/a11y.utils';
import { useFeedback } from '@/core/feedback/FeedbackScope';
import { useControllableState } from '@/core/hooks/useControllableState';
import { PHOTO_LOOK } from '@/inputs/photofield/photofield.constants';
import { withSize } from '@/inputs/photofield/photofield.size.utils';
import type {
  CroppedPhoto,
  PhotoCrop,
  PhotoFieldLabels,
  PhotoFieldProps,
  PhotoSource,
  PhotoStep,
} from '@/inputs/photofield/photofield.types';
import { toPercent } from '@/inputs/photofield/photofield.utils';
import { cutFile, pickFile } from '@/inputs/photofield/photofield.web.utils';

type Params = Pick<PhotoFieldProps, 'value' | 'defaultValue' | 'onValueChange' | 'onPick' | 'onUpload' | 'maxSize'> & {
  labels: PhotoFieldLabels;
};

/** How often the percent is said aloud while a photo goes up. */
const SPOKEN_EVERY = 25;

export const usePhotoField = (props: Params) => {
  const { giveFeedback } = useFeedback();
  const [value, setValue] = useControllableState<string | null>(props.value, props.defaultValue ?? null);
  const [step, setStep] = useState<PhotoStep>({ at: 'rest' });
  const [made, setMade] = useState<{ value: string; photo: CroppedPhoto }>();
  const [unreadable, setUnreadable] = useState(false);
  /** Counts photos that just arrived, for the landing. */
  const [arrived, setArrived] = useState(0);
  const upload = useRef<AbortController>(null);
  const latest = useRef(props);
  latest.current = props;

  useEffect(() => () => upload.current?.abort(), []);

  const finish = (photo: CroppedPhoto, address: string) => {
    setMade({ value: address, photo });
    setValue(address);
    setStep({ at: 'rest' });
    setArrived((n) => n + 1);
    giveFeedback('success');
    announce(latest.current.labels.done);
    latest.current.onValueChange?.(address, photo);
  };

  const send = async (photo: CroppedPhoto) => {
    const { onUpload, labels } = latest.current;
    if (!onUpload) return finish(photo, photo.source.uri);
    const controller = new AbortController();
    upload.current = controller;
    const { signal } = controller;
    let said = 0;
    setStep({ at: 'uploading', photo });
    announce(labels.uploading(undefined));
    try {
      const address = await onUpload(photo, {
        signal,
        onProgress: (fraction) => {
          if (signal.aborted) return;
          const percent = toPercent(fraction);
          if (percent !== undefined && percent >= said + SPOKEN_EVERY && percent < 100) {
            said = percent - (percent % SPOKEN_EVERY);
            announce(labels.uploading(percent));
          }
          setStep({ at: 'uploading', photo, progress: fraction });
        },
      });
      if (!signal.aborted) finish(photo, address || photo.source.uri);
    } catch {
      if (signal.aborted) return;
      setStep({ at: 'stopped', photo });
      giveFeedback('error');
      announce(labels.stopped, { assertive: true });
    }
  };

  const take = async (source: PhotoSource) => {
    setUnreadable(false);
    try {
      const sized = await withSize(source);
      setStep({ at: 'crop', source: sized });
      giveFeedback('lift');
      announce(latest.current.labels.crop);
    } catch {
      setUnreadable(true);
      giveFeedback('error');
      announce(latest.current.labels.unreadable, { assertive: true });
    }
  };

  return {
    value,
    step,
    arrived,
    unreadable,
    /** The source and crop behind the value shown, when it was made here. */
    placed: made && made.value === value ? made.photo : undefined,
    take,
    pick: async () => {
      // A picker that rejects is a user who backed out, as `null` is.
      const source = await (latest.current.onPick ?? pickFile)().catch(() => null);
      if (source) await take(source);
    },
    use: async (source: Required<PhotoSource>, crop: PhotoCrop) => {
      const photo: CroppedPhoto = { source, crop };
      giveFeedback('drop');
      photo.file = await cutFile(photo, latest.current.maxSize ?? PHOTO_LOOK.maxSize);
      await send(photo);
    },
    retry: () => {
      if (step.at === 'stopped') send(step.photo);
    },
    cancel: () => {
      upload.current?.abort();
      setStep({ at: 'rest' });
    },
    remove: () => {
      setValue(null);
      setArrived(0);
      giveFeedback('delete');
      announce(latest.current.labels.removed);
      latest.current.onValueChange?.(null);
    },
  };
};
