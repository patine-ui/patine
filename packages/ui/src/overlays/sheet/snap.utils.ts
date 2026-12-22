import { SNAP_CONTENT, SNAP_PROJECTION_MS, SNAP_RESISTANCE } from './sheet.constants';
import type { SnapLimits, SnapPoint, SnapRoom } from './sheet.types';
import { resolveSheetHeight } from './sheet.utils';

/** Each stop's height in px, in the order given. None is taller than the room there is, such as above the keyboard. */
export const resolveSnapPoints = (points: readonly SnapPoint[], { area, room, content }: SnapRoom) =>
  points.map((point) => Math.min(room, point === SNAP_CONTENT ? content : (resolveSheetHeight(point, area) ?? 0)));

/** Past an end the sheet follows less and less of the finger, never reaching `size` more, as iOS scroll views do. */
const resist = (over: number, size: number) => {
  'worklet';
  return size * (1 - 1 / ((over * SNAP_RESISTANCE) / size + 1));
};
const unresist = (shown: number, size: number) => {
  'worklet';
  return (size / SNAP_RESISTANCE) * (1 / (1 - shown / size) - 1);
};

/** How tall the sheet shows for where the finger has it: the same between the stops, resisting past the ends. */
export const toPosition = (raw: number, { lowest, highest, canClose }: SnapLimits) => {
  'worklet';
  if (raw > highest) return highest + resist(raw - highest, highest);
  if (raw < lowest && !canClose) return lowest - resist(lowest - raw, lowest);
  return raw;
};

/** Undoes `toPosition`, for a sheet caught on its way. */
export const fromPosition = (shown: number, { lowest, highest, canClose }: SnapLimits) => {
  'worklet';
  if (shown > highest) return highest + unresist(shown - highest, highest);
  if (shown < lowest && !canClose) return lowest - unresist(lowest - shown, lowest);
  return shown;
};

/**
 * The stop nearest to where a release is heading (`vy` in px/ms, down is positive), or null for closed. Of stops at one height,
 * as when the keyboard leaves room for no more, it stays on `current`.
 */
export const getSnapTarget = (shown: number, vy: number, heights: readonly number[], canClose: boolean, current = 0): number | null => {
  'worklet';
  const heading = shown - vy * SNAP_PROJECTION_MS;
  const distance = (height: number) => Math.abs(height - heading);
  const nearest = heights.reduce((best, height, i) => (distance(height) < distance(heights[best] ?? 0) ? i : best), current);
  return canClose && distance(0) < distance(heights[nearest] ?? 0) ? null : nearest;
};

/** The next stop up or down by height, or the same one at the end. */
export const stepSnap = (heights: readonly number[], index: number, direction: 1 | -1) => {
  const from = heights[index] ?? 0;
  return heights.reduce((best, height, i) => {
    if ((height - from) * direction <= 0) return best;
    const current = heights[best] ?? 0;
    return best === index || Math.abs(height - from) < Math.abs(current - from) ? i : best;
  }, index);
};

/** Whether a vertical drag that starts on the content moves the sheet rather than scrolling. */
export const dragsSheet = (dy: number, atTop: boolean, contentAtStart: boolean) => (dy < 0 ? !atTop : contentAtStart);
