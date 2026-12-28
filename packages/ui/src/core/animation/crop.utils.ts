import type { CropSize, CropView } from './crop.types';

export const CROP_ZOOM = { min: 1, max: 4 } as const;
/** How much of a pull past the end the picture follows: the weight at the edges. */
const GIVE = 0.3;

/** The picture's size in points at a zoom: at 1 it just covers the window. */
export const shownSize = (image: CropSize, window: CropSize, zoom: number): CropSize => {
  'worklet';
  const scale = Math.max(window.width / image.width, window.height / image.height) * zoom;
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
export const clampView = (image: CropSize, window: CropSize, view: CropView): CropView => {
  'worklet';
  const zoom = clampZoom(view.zoom);
  const { width, height } = shownSize(image, window, zoom);
  const hold = (at: number, length: number, frame: number) => {
    'worklet';
    const reach = Math.max(0, (length - frame) / 2);
    return Math.min(reach, Math.max(-reach, at));
  };
  return {
    zoom,
    x: hold(view.x, width, window.width),
    y: hold(view.y, height, window.height),
  };
};

/** What is drawn while a finger holds it: past an end it follows, but heavily. */
export const stretchView = (image: CropSize, window: CropSize, view: CropView): CropView => {
  'worklet';
  const held = clampView(image, window, view);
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

/** The window as a box of the picture's own pixels. */
export const cropRect = (image: CropSize, window: CropSize, view: CropView) => {
  const scale = shownSize(image, window, view.zoom).width / image.width;
  const width = Math.min(image.width, Math.round(window.width / scale));
  const height = Math.min(image.height, Math.round(window.height / scale));
  const place = (offset: number, length: number, size: number) =>
    Math.min(length - size, Math.max(0, Math.round(length / 2 - offset / scale - size / 2)));
  return {
    x: place(view.x, image.width, width),
    y: place(view.y, image.height, height),
    width,
    height,
  };
};
