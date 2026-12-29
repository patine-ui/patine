import { useRef, useState } from 'react';

import { announce } from '@/core/a11y/a11y.utils';
import { useFeedback } from '@/core/feedback/FeedbackScope';
import { useControllableState } from '@/core/hooks/useControllableState';
import { withSize } from '@/inputs/photocrop/photocrop.size.utils';
import type { CropRect } from '@/inputs/photocrop/photocrop.types';
import { cutFile } from '@/inputs/photocrop/photocrop.web.utils';
import { PHOTO_LOOK } from '@/inputs/photofield/photofield.constants';
import type {
  CroppedPhoto,
  PhotoFieldLabels,
  PhotoFieldProps,
  PhotoProblem,
  PhotoSource,
  PhotoStep,
  SizedPhoto,
} from '@/inputs/photofield/photofield.types';
import { turnedAway } from '@/inputs/photofield/photofield.utils';
import { pickFile, releaseUrl } from '@/inputs/photofield/photofield.web.utils';
import { useOwnUrls } from './useOwnUrls';
import { useUpload } from './useUpload';

type Params = Pick<PhotoFieldProps, 'value' | 'defaultValue' | 'onValueChange' | 'onPick' | 'onUpload' | 'maxSize' | 'maxBytes'> & {
  labels: PhotoFieldLabels;
};

export const usePhotoField = (props: Params) => {
  const { giveFeedback } = useFeedback();
  const [value, setValue] = useControllableState<string | null>(props.value, props.defaultValue ?? null);
  const [source, setSource] = useState<SizedPhoto>();
  const [made, setMade] = useState<{ value: string; photo: CroppedPhoto }>();
  const [problem, setProblem] = useState<PhotoProblem>();
  /** A chosen picture is being opened, which takes a while from a slow network */
  const [reading, setReading] = useState(false);
  /** What Remove took away, until another is chosen */
  const [removed, setRemoved] = useState<{ value: string; made: typeof made }>();
  /** Counts photos that just arrived, for the landing. */
  const [arrived, setArrived] = useState(0);
  const latest = useRef(props);
  latest.current = props;

  const finish = (photo: CroppedPhoto, address: string) => {
    setMade({ value: address, photo });
    setValue(address);
    setArrived((n) => n + 1);
    giveFeedback('success');
    announce(latest.current.labels.done);
    latest.current.onValueChange?.(address, photo);
  };

  const upload = useUpload<CroppedPhoto, string | undefined>({
    run: async (photo, controls) => (await latest.current.onUpload?.(photo, controls)) || undefined,
    onStart: () => announce(latest.current.labels.uploading(undefined)),
    onQuarter: (percent) => announce(latest.current.labels.uploading(percent)),
    onDone: (photo, address) => finish(photo, address || photo.source.uri),
    onStopped: () => {
      giveFeedback('error');
      announce(latest.current.labels.stopped, { assertive: true });
    },
  });

  const own = useOwnUrls(
    [
      value,
      source?.uri,
      upload.state?.item.source.uri,
      made?.value,
      made?.photo.source.uri,
      removed?.value,
      removed?.made?.photo.source.uri,
    ],
    [value, made?.value]
  );
  const cropping = useRef(source);
  cropping.current = source;

  const turnAway = (why: PhotoProblem) => {
    setProblem(why);
    giveFeedback('error');
    const { labels, maxBytes = PHOTO_LOOK.maxBytes } = latest.current;
    announce(why === 'tooBig' ? labels.tooBig(Math.round(maxBytes / 1024 / 1024)) : labels[why], { assertive: true });
  };

  /** `ours`: the field made the address itself, so it is the field's to release. */
  const take = async (chosen: PhotoSource, ours: boolean) => {
    setProblem(undefined);
    const refuse = (why: PhotoProblem) => {
      if (ours) releaseUrl(chosen.uri);
      turnAway(why);
    };
    const why = turnedAway(chosen, latest.current.maxBytes ?? PHOTO_LOOK.maxBytes);
    if (why) return refuse(why);
    setReading(true);
    try {
      const sized = await withSize(chosen).finally(() => setReading(false));
      if (ours) own(chosen.uri);
      setSource(sized);
      setRemoved(undefined);
      giveFeedback('lift');
      announce(latest.current.labels.crop);
    } catch {
      refuse('unreadable');
    }
  };

  const step: PhotoStep = source
    ? { at: 'crop', source }
    : upload.state
      ? upload.state.stopped
        ? { at: 'stopped', photo: upload.state.item }
        : { at: 'uploading', photo: upload.state.item, progress: upload.state.progress }
      : { at: 'rest' };

  return {
    value,
    step,
    arrived,
    problem,
    reading,
    /** The source and crop behind the value shown, when it was made here. */
    placed: made && made.value === value ? made.photo : undefined,
    drop: (chosen: PhotoSource) => take(chosen, true),
    pick: async () => {
      const { onPick } = latest.current;
      // A picker that rejects is a user who backed out, as `null` is.
      const chosen = await (onPick ?? pickFile)().catch(() => null);
      if (chosen) await take(chosen, !onPick);
    },
    use: async (from: SizedPhoto, crop: CropRect) => {
      const photo: CroppedPhoto = { source: from, crop };
      giveFeedback('drop');
      photo.file = await cutFile(from.uri, crop, 0, latest.current.maxSize ?? PHOTO_LOOK.maxSize);
      // Cancelled, or used already, while the file was being cut.
      if (cropping.current !== from) return;
      cropping.current = undefined;
      setSource(undefined);
      if (latest.current.onUpload) await upload.send(photo);
      else finish(photo, photo.source.uri);
    },
    retry: upload.retry,
    cancel: () => {
      setSource(undefined);
      upload.cancel();
    },
    canUndo: !!removed && !value,
    undo: () => {
      if (!removed) return;
      setMade(removed.made);
      setValue(removed.value);
      setRemoved(undefined);
      setArrived((n) => n + 1);
      giveFeedback('success');
      announce(latest.current.labels.done);
      latest.current.onValueChange?.(removed.value, removed.made?.photo);
    },
    remove: () => {
      if (value) setRemoved({ value, made: made?.value === value ? made : undefined });
      setValue(null);
      setArrived(0);
      setMade(undefined);
      setProblem(undefined);
      giveFeedback('delete');
      announce(latest.current.labels.removed);
      latest.current.onValueChange?.(null);
    },
  };
};
