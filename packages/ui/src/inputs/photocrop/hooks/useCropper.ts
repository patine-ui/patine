import { useCallback, useEffect, useRef, useState } from 'react';
import type { AccessibilityActionEvent, KeyDownEvent } from 'react-native';

import { KEY } from '@/core/a11y/a11y.constants';
import type { CropView } from '@/core/animation/crop.types';
import { cropRect, focusOf } from '@/core/animation/crop.utils';
import { useCrop } from '@/core/animation/hooks/useCrop';
import { IS_WEB } from '@/core/core.constants';
import type { HostRef } from '@/core/core.types';
import { useTheme } from '@/core/theme/ThemeProvider';
import { CROP_LOOK } from '@/inputs/photocrop/photocrop.constants';
import type { CropRect, CropSizePixels, PhotoCropLabels, SizedPhoto } from '@/inputs/photocrop/photocrop.types';
import { fromZoom, toZoom } from '@/inputs/photocrop/photocrop.utils';
import type { WebEvent, WebWheelNode } from '@/inputs/photocrop/photocrop.web.types';

const MIDDLE = { x: 0.5, y: 0.5 };

export const useCropper = (image: SizedPhoto, stage: CropSizePixels, window: CropSizePixels, labels: PhotoCropLabels, start = MIDDLE) => {
  const theme = useTheme();
  const [view, setView] = useState<CropView>({ zoom: 1, x: 0, y: 0 });
  const [turn, setTurn] = useState(0);
  const latest = useRef({ view, turn, window });
  latest.current = { view, turn, window };
  /** What the user framed: another shape opens on it. */
  const focus = useRef(start);
  const onRest = useCallback(
    (next: CropView) => {
      latest.current.view = next;
      focus.current = focusOf(image, latest.current.window, next, latest.current.turn);
      setView(next);
    },
    [image]
  );
  const middle = {
    x: stage.width / 2,
    y: stage.height / 2,
  };
  const crop = useCrop({ image, window, middle, spring: theme.motion.springs.snap, onRest });
  const { lookAt } = crop;
  // On mount, and each time the window takes another shape.
  useEffect(() => setView(lookAt(focus.current)), [lookAt]);

  const zoomBy = (by: number) => {
    crop.zoomTo(latest.current.view.zoom + by);
    crop.nudge(0, 0);
  };
  const { nudge, zoomStep } = CROP_LOOK;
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
    const node = root.current as unknown as WebWheelNode | null;
    if (!IS_WEB || !node?.addEventListener) return;
    const scroll = (event: WebEvent) => {
      event.preventDefault();
      wheel.current(-event.deltaY * CROP_LOOK.wheel * (event.ctrlKey ? 5 : 1));
    };
    node.addEventListener('wheel', scroll, { passive: false });
    return () => node.removeEventListener('wheel', scroll);
  }, []);

  const rect = (): CropRect => cropRect(image, window, latest.current.view, latest.current.turn);

  return {
    root,
    crop,
    turn,
    at: fromZoom(view.zoom),
    zoomStep: (direction: 1 | -1) => zoomBy(direction * zoomStep),
    /** The cut as it rests now, for what is drawn about it. */
    resting: cropRect(image, window, view, turn),
    rect,
    turnTo: (degrees: number) => {
      latest.current.turn = degrees;
      setTurn(degrees);
      setView(crop.turnTo(degrees));
    },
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
  };
};
