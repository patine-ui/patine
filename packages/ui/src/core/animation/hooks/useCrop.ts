import { useMemo } from 'react';

import { Gesture } from 'react-native-gesture-handler';
import { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

import type { Crop, CropOptions, CropView } from '@/core/animation/crop.types';
import { clampView, shownSize, stretchView, viewOn, zoomAt } from '@/core/animation/crop.utils';
import { holdAt, onJS, onUI, settle, webDeps } from '@/core/animation/feel.utils';
import { useCalls } from '@/core/animation/hooks/useCalls';
import { useReducedMotion } from '@/core/animation/hooks/useReducedMotion';

/** A picture moved and zoomed under a crop window by drag and pinch, on the UI thread, with weight at the edges. */
export const useCrop = ({ image, window, middle, spring, onRest }: CropOptions): Crop => {
  const zoom = useSharedValue(1);
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const turn = useSharedValue(0);
  /** Where the fingers have asked for, past the ends too. */
  const asked = useSharedValue<CropView>({ zoom: 1, x: 0, y: 0 });
  const holding = useSharedValue(0);
  /** Where the finger came down */
  const landed = useSharedValue({ x: 0, y: 0 });
  const { width, height } = image;
  const { width: across, height: down } = window;
  const { x: midX, y: midY } = middle;
  const still = useReducedMotion();
  const calls = useCalls({ onRest });

  const style = useAnimatedStyle(
    () => {
      const shown = shownSize({ width, height }, { width: across, height: down }, zoom.get(), turn.get());
      return {
        width: shown.width,
        height: shown.height,
        left: (across - shown.width) / 2,
        top: (down - shown.height) / 2,
        transform: [{ translateX: x.get() }, { translateY: y.get() }, { rotate: `${turn.get()}deg` }],
      };
    },
    webDeps([width, height, across, down, zoom, x, y, turn])
  ) as unknown as Crop['style'];

  const hands = useMemo(() => {
    const size = { width, height };
    const frame = { width: across, height: down };
    const show = (view: CropView) => {
      'worklet';
      zoom.set(view.zoom);
      x.set(view.x);
      y.set(view.y);
    };
    const move = (view: CropView) => {
      'worklet';
      const to = clampView(size, frame, view, turn.get());
      settle(zoom, to.zoom, spring, { still });
      settle(x, to.x, spring, { still });
      settle(y, to.y, spring, { still });
      asked.set(to);
      return to;
    };
    const grab = () => {
      'worklet';
      // Where it is drawn, not where it's going: caught on its way, it stays under the finger.
      if (holding.get() === 0) asked.set({ zoom: holdAt(zoom), x: holdAt(x), y: holdAt(y) });
      holding.set(holding.get() + 1);
    };
    const drag = (view: CropView) => {
      'worklet';
      asked.set(view);
      show(stretchView(size, frame, view, turn.get()));
    };
    const letGo = () => {
      'worklet';
      holding.set(holding.get() - 1);
      if (holding.get() === 0) onJS(calls.onRest)(move(asked.get()));
    };
    const pan = Gesture.Pan()
      .withTestId('crop')
      .averageTouches(true)
      // From the first move: the middle of a pinch stays put, and on Android the page would scroll before the pinch had begun.
      .minDistance(0)
      .onBegin((e) => {
        'worklet';
        landed.set({ x: e.absoluteX, y: e.absoluteY });
      })
      .onStart((e) => {
        'worklet';
        grab();
        // A second finger moves the point that is told of to between the two: no finger went there.
        if (e.numberOfPointers > 1) return;
        const now = asked.get();
        // What the finger went before this: the changes to come count from the translation's nought.
        const aheadX = e.absoluteX - landed.get().x - e.translationX;
        const aheadY = e.absoluteY - landed.get().y - e.translationY;
        drag({ zoom: now.zoom, x: now.x + aheadX, y: now.y + aheadY });
      })
      .onChange((e) => {
        'worklet';
        const now = asked.get();
        drag({ zoom: now.zoom, x: now.x + e.changeX, y: now.y + e.changeY });
      })
      .onEnd(letGo);
    const pinch = Gesture.Pinch()
      .onStart(grab)
      .onChange((e) => {
        'worklet';
        const now = asked.get();
        drag(zoomAt(now, now.zoom * e.scaleChange, e.focalX - midX, e.focalY - midY));
      })
      .onEnd(letGo);
    return {
      gesture: Gesture.Simultaneous(pan, pinch),
      // Read and written where the values live: from JS, a phone still hands back what was there before the last write.
      zoomTo: onUI((next: number) => {
        'worklet';
        const view = clampView(size, frame, zoomAt(asked.get(), next, 0, 0), turn.get());
        asked.set(view);
        show(view);
      }),
      turnTo: (degrees: number) => {
        turn.set(degrees);
        const view = clampView(size, frame, asked.get(), degrees);
        asked.set(view);
        show(view);
        return view;
      },
      lookAt: (focus: { x: number; y: number }) => {
        const view = viewOn(size, frame, asked.get().zoom, focus, turn.get());
        asked.set(view);
        show(view);
        return view;
      },
      nudge: onUI((dx: number, dy: number) => {
        'worklet';
        const now = asked.get();
        onJS(calls.onRest)(move({ zoom: now.zoom, x: now.x + dx, y: now.y + dy }));
      }),
    };
  }, [width, height, across, down, midX, midY, spring, still, calls, zoom, x, y, turn, asked, holding, landed]);

  return {
    ...hands,
    style,
  };
};
