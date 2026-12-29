import type { CropSize, CropView } from './crop.types';

export const CROP_ZOOM = { min: 1, max: 4 } as const;
/** How much of a pull past the end the picture follows: the weight at the edges. */
const GIVE = 0.3;

/** A point turned about the middle, clockwise on screen. */
export const turnPoint = (x: number, y: number, degrees: number) => {
  'worklet';
  const angle = (degrees * Math.PI) / 180;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return {
    x: x * cos - y * sin,
    y: x * sin + y * cos,
  };
};

/** The upright box, along the picture's own sides, that holds a window lying turned over it. */
export const turnedBox = (window: CropSize, degrees: number): CropSize => {
  'worklet';
  const angle = (Math.abs(degrees) * Math.PI) / 180;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return {
    width: window.width * cos + window.height * sin,
    height: window.width * sin + window.height * cos,
  };
};

/** The picture's size in points at a zoom: at 1 it just covers the window, however far it is turned. */
export const shownSize = (image: CropSize, window: CropSize, zoom: number, turn = 0): CropSize => {
  'worklet';
  const box = turnedBox(window, turn);
  const scale = Math.max(box.width / image.width, box.height / image.height) * zoom;
  return {
    width: image.width * scale,
    height: image.height * scale,
  };
};

export const clampZoom = (zoom: number) => {
  'worklet';
  return Math.min(CROP_ZOOM.max, Math.max(CROP_ZOOM.min, zoom));
};

/** Kept where the window stays full. */
export const clampView = (image: CropSize, window: CropSize, view: CropView, turn = 0): CropView => {
  'worklet';
  const zoom = clampZoom(view.zoom);
  const { width, height } = shownSize(image, window, zoom, turn);
  const box = turnedBox(window, turn);
  const hold = (at: number, length: number, frame: number) => {
    'worklet';
    const reach = Math.max(0, (length - frame) / 2);
    return Math.min(reach, Math.max(-reach, at));
  };
  // Held along the picture's own sides, then turned back onto the screen.
  const lying = turnPoint(view.x, view.y, -turn);
  const held = turnPoint(hold(lying.x, width, box.width), hold(lying.y, height, box.height), turn);
  return {
    zoom,
    x: held.x,
    y: held.y,
  };
};

/** What is drawn while a finger holds it: past an end it follows, but heavily. */
export const stretchView = (image: CropSize, window: CropSize, view: CropView, turn = 0): CropView => {
  'worklet';
  const held = clampView(image, window, view, turn);
  const give = (at: number, end: number) => {
    'worklet';
    return end + (at - end) * GIVE;
  };
  return {
    zoom: give(view.zoom, held.zoom),
    x: give(view.x, held.x),
    y: give(view.y, held.y),
  };
};

/** Zooms about a point, given from the window's middle, which stays under the finger. */
export const zoomAt = (view: CropView, zoom: number, fx: number, fy: number): CropView => {
  'worklet';
  const by = zoom / view.zoom;
  return {
    zoom,
    x: fx - (fx - view.x) * by,
    y: fy - (fy - view.y) * by,
  };
};

/**
 * The window as a box of the picture's own pixels. Turned, it is the upright box of the window's size about the window's middle:
 * turn the picture by `turn` about that middle and the box is the cut.
 */
export const cropRect = (image: CropSize, window: CropSize, view: CropView, turn = 0) => {
  const scale = shownSize(image, window, view.zoom, turn).width / image.width;
  const width = Math.min(image.width, Math.round(window.width / scale));
  const height = Math.min(image.height, Math.round(window.height / scale));
  const offset = turnPoint(view.x, view.y, -turn);
  const place = (moved: number, length: number, size: number) =>
    Math.min(length - size, Math.max(0, Math.round(length / 2 - moved / scale - size / 2)));
  return {
    x: place(offset.x, image.width, width),
    y: place(offset.y, image.height, height),
    width,
    height,
  };
};

/** The point of the picture in the window's middle, as a fraction of its width and height. */
export const focusOf = (image: CropSize, window: CropSize, view: CropView, turn = 0) => {
  const rect = cropRect(image, window, view, turn);
  return {
    x: (rect.x + rect.width / 2) / image.width,
    y: (rect.y + rect.height / 2) / image.height,
  };
};

/** The view with a point of the picture in the window's middle, or as near it as the picture's edges let it be. */
export const viewOn = (image: CropSize, window: CropSize, zoom: number, focus: { x: number; y: number }, turn = 0): CropView => {
  const { width, height } = shownSize(image, window, zoom, turn);
  const { x, y } = turnPoint((0.5 - focus.x) * width, (0.5 - focus.y) * height, turn);
  return clampView(
    image,
    window,
    {
      zoom,
      x,
      y,
    },
    turn
  );
};
