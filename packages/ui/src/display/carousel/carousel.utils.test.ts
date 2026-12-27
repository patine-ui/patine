import {
  copiesFor,
  edgePadding,
  formatSlideLabel,
  indexAtOffset,
  nearestVirtual,
  reachOf,
  recenter,
  resolveItemSize,
  restIndex,
  slidesInView,
  stepIndex,
  toReal,
} from './carousel.utils';

describe('carousel utils', () => {
  it('renders three copies only for a loop of two or more', () => {
    expect(copiesFor(5, true)).toBe(3);
    expect(copiesFor(1, true)).toBe(1);
    expect(copiesFor(5, false)).toBe(1);
  });

  it('resolves item widths and centring padding', () => {
    expect(resolveItemSize(300, 400)).toBe(300);
    expect(resolveItemSize('80%', 400)).toBe(320);
    expect(edgePadding(400, 320, true)).toBe(40);
    expect(edgePadding(400, 320, false)).toBe(0);
    expect(edgePadding(400, 500, true)).toBe(0);
  });

  it('finds the slide at an offset, held to the rendered range', () => {
    expect(indexAtOffset(0, 100, 5)).toBe(0);
    expect(indexAtOffset(149, 100, 5)).toBe(1);
    expect(indexAtOffset(151, 100, 5)).toBe(2);
    expect(indexAtOffset(9999, 100, 5)).toBe(4);
    expect(indexAtOffset(-50, 100, 5)).toBe(0);
    expect(indexAtOffset(300, 0, 5)).toBe(0);
  });

  it('rests on the nearest slide, or on the next one along after a throw', () => {
    expect(restIndex(140, 0, 100, [0, 4])).toBe(1);
    expect(restIndex(120, 1, 100, [0, 4])).toBe(2);
    expect(restIndex(180, -1, 100, [0, 4])).toBe(1);
    expect(restIndex(-20, -1, 100, [0, 4])).toBe(0);
    expect(restIndex(420, 1, 100, [0, 4])).toBe(4);
    expect(restIndex(100, 1, 0, [0, 4])).toBe(0);
  });

  it('moves by one slide at most from where the drag began, however far and fast it went', () => {
    const first = reachOf(3, 100, 3, slidesInView(100, 100, 0));
    expect(first).toEqual([0, 1]);
    // Just past the second picture and still moving: this went on to the third.
    expect(restIndex(104, 2, 100, first)).toBe(1);
    expect(restIndex(190, 0, 100, first)).toBe(1);
    expect(restIndex(12, 0.1, 100, first)).toBe(0);
    expect(restIndex(96, -2, 100, reachOf(200, 100, 3, 1))).toBe(1);
  });

  it('lets a drag go as far as there are slides in view', () => {
    expect(slidesInView(390, 390, 0)).toBe(1);
    expect(slidesInView(390, 292, 12)).toBe(1);
    expect(slidesInView(390, 134, 12)).toBe(3);
    expect(slidesInView(0, 0, 12)).toBe(1);
    expect(reachOf(400, 100, 10, 3)).toEqual([1, 7]);
  });

  it('maps rendered slides to real ones', () => {
    expect(toReal(7, 5)).toBe(2);
    expect(toReal(-1, 5)).toBe(4);
    expect(toReal(3, 0)).toBe(0);
  });

  it('picks the nearest copy of a slide in a loop', () => {
    expect(nearestVirtual(2, 0, 5, 1)).toBe(2);
    // From the last slide of the middle copy, slide 0 is the next copy's first, one step on.
    expect(nearestVirtual(0, 9, 5, 3)).toBe(10);
    // From the first, slide 4 is the previous copy's last, one step back.
    expect(nearestVirtual(4, 5, 5, 3)).toBe(4);
    expect(nearestVirtual(2, 6, 5, 3)).toBe(7);
  });

  it('recentres only when a loop drifts into an outer copy', () => {
    expect(recenter(10, 5, 3)).toBe(5);
    expect(recenter(4, 5, 3)).toBe(9);
    expect(recenter(7, 5, 3)).toBeNull();
    expect(recenter(10, 5, 1)).toBeNull();
  });

  it('steps with wrapping in a loop and holds at the ends otherwise', () => {
    expect(stepIndex(4, 1, 5, true)).toBe(0);
    expect(stepIndex(0, -1, 5, true)).toBe(4);
    expect(stepIndex(4, 1, 5, false)).toBe(4);
    expect(stepIndex(0, -1, 5, false)).toBe(0);
  });

  it('fills slide labels', () => {
    expect(formatSlideLabel('Slide {page} of {count}', 2, 5)).toBe('Slide 2 of 5');
  });
});
