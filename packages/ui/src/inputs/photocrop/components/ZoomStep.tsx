import { useEffect, useRef } from 'react';

import { IconButton } from '@/actions/iconbutton/IconButton';
import { CROP_LOOK } from '@/inputs/photocrop/photocrop.constants';
import { CropMark } from './CropMarks';

export interface ZoomStepProps {
  mark: 'minus' | 'plus';
  label: string;
  /** At that end of the zoom */
  disabled: boolean;
  onStep: () => void;
}

/** One step of zoom a press, and step after step while it is held. */
export const ZoomStep = ({ mark, label, disabled, onStep }: ZoomStepProps) => {
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);
  const latest = useRef(onStep);
  latest.current = onStep;
  const stop = () => clearInterval(timer.current);
  // At an end it stops hearing the finger lift.
  useEffect(() => {
    if (disabled) clearInterval(timer.current);
    return () => clearInterval(timer.current);
  }, [disabled]);
  return (
    <IconButton
      aria-label={label}
      variant="secondary"
      shape="circle"
      disabled={disabled}
      onPress={() => latest.current()}
      onLongPress={() => {
        stop();
        latest.current();
        timer.current = setInterval(() => latest.current(), CROP_LOOK.repeat);
      }}
      onPressOut={stop}
    >
      <CropMark name={mark} />
    </IconButton>
  );
};
