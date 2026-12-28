import { useCallback, useEffect, useRef, useState } from 'react';
import type { AccessibilityActionEvent, KeyDownEvent } from 'react-native';

import { KEY } from '@/core/a11y/a11y.constants';
import type { CropSize, CropView } from '@/core/animation/crop.types';
import { cropRect } from '@/core/animation/crop.utils';
import { useCrop } from '@/core/animation/hooks/useCrop';
import { IS_WEB } from '@/core/core.constants';
import type { HostRef } from '@/core/core.types';
import { useTheme } from '@/core/theme/ThemeProvider';
import { PHOTO_LOOK } from '@/inputs/photofield/photofield.constants';
import type { PhotoCrop, PhotoFieldLabels } from '@/inputs/photofield/photofield.types';
import { fromZoom, toZoom } from '@/inputs/photofield/photofield.utils';
import type { WebEvent, WebNode } from '@/inputs/photofield/photofield.web.types';

export const useCropper = (image: CropSize, stage: number, ratio: number, labels: PhotoFieldLabels) => {
  const theme = useTheme();
  const [at, setAt] = useState(0);
  const view = useRef<CropView>({ zoom: 1, x: 0, y: 0 });
  // The stage is the window itself: at the smallest zoom the picture fills it, so it never stands on black.
  const window = {
    width: Math.min(stage, stage * ratio),
    height: Math.min(stage, stage / ratio),
  };
  const onRest = useCallback((next: CropView) => {
    view.current = next;
    setAt(fromZoom(next.zoom));
  }, []);
  const middle = {
    x: window.width / 2,
    y: window.height / 2,
  };
  const crop = useCrop({ image, window, middle, spring: theme.motion.springs.snap, onRest });

  const zoomBy = (by: number) => {
    crop.zoomTo(view.current.zoom + by);
    crop.nudge(0, 0);
  };
  const { nudge, zoomStep } = PHOTO_LOOK;
  const moves = [
    { name: 'moveUp', key: KEY.up, label: labels.moveUp, run: () => crop.nudge(0, -nudge) },
    { name: 'moveDown', key: KEY.down, label: labels.moveDown, run: () => crop.nudge(0, nudge) },
    { name: 'moveLeft', key: KEY.left, label: labels.moveLeft, run: () => crop.nudge(-nudge, 0) },
    { name: 'moveRight', key: KEY.right, label: labels.moveRight, run: () => crop.nudge(nudge, 0) },
    { name: 'increment', key: '+', label: labels.zoomIn, run: () => zoomBy(zoomStep) },
    { name: 'decrement', key: '-', label: labels.zoomOut, run: () => zoomBy(-zoomStep) },
  ];

  const root = useRef<HostRef>(null);
  const wheel = useRef(zoomBy);
  wheel.current = zoomBy;
  // A wheel and a trackpad's pinch both arrive as one, and neither should scroll the page under the picture.
  useEffect(() => {
    const node = root.current as unknown as WebNode | null;
    if (!IS_WEB || !node?.addEventListener) return;
    const turn = (event: WebEvent) => {
      event.preventDefault();
      wheel.current(-event.deltaY * PHOTO_LOOK.wheel * (event.ctrlKey ? 5 : 1));
    };
    node.addEventListener('wheel', turn, { passive: false });
    return () => node.removeEventListener('wheel', turn);
  }, []);

  return {
    root,
    window,
    at,
    crop,
    onKeyDown: (event: KeyDownEvent) => {
      const move = moves.find((m) => m.key === event.nativeEvent.key);
      if (!move) return;
      event.preventDefault();
      move.run();
    },
    actions: moves.map(({ name, label }) => ({
      name,
      label,
    })),
    onAction: (event: AccessibilityActionEvent) => moves.find((m) => m.name === event.nativeEvent.actionName)?.run(),
    onSlide: (next: number) => crop.zoomTo(toZoom(next)),
    onSlid: (next: number) => {
      crop.zoomTo(toZoom(next));
      crop.nudge(0, 0);
    },
    rect: (): PhotoCrop => cropRect(image, window, view.current),
  };
};
