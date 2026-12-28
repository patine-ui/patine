import type { CropSize, CropView } from './crop.types';

export const CROP_ZOOM = { min: 1, max: 4 } as const;
/** How much of a pull past the end the picture follows: the weight at the edges. */
const GIVE = 0.3;

/** The picture's size in points at a zoom: at 1 it just covers the window. */
export const shownSize = (image: CropSize, side: number, zoom: number): CropSize => {
  'worklet';
  const scale = (side / Math.min(image.width, image.height)) * zoom;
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
export const clampView = (image: CropSize, side: number, view: CropView): CropView => {
  'worklet';
  const zoom = clampZoom(view.zoom);
  const { width, height } = shownSize(image, side, zoom);
  const hold = (at: number, length: number) => {
    'worklet';
    const reach = Math.max(0, (length - side) / 2);
    return Math.min(reach, Math.max(-reach, at));
  };
  return {
    zoom,
    x: hold(view.x, width),
    y: hold(view.y, height),
  };
};

/** What is drawn while a finger holds it: past an end it follows, but heavily. */
export const stretchView = (image: CropSize, side: number, view: CropView): CropView => {
  'worklet';
  const held = clampView(image, side, view);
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

/** The window as a square of the picture's own pixels. */
export const cropRect = (image: CropSize, side: number, view: CropView) => {
  const scale = shownSize(image, side, view.zoom).width / image.width;
  const size = Math.min(image.width, image.height, Math.round(side / scale));
  const place = (middle: number, offset: number, length: number) =>
    Math.min(length - size, Math.max(0, Math.round(middle - offset / scale - size / 2)));
  return {
    x: place(image.width / 2, view.x, image.width),
    y: place(image.height / 2, view.y, image.height),
    width: size,
    height: size,
  };
};
