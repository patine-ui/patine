import { mirroredError } from './measure.utils';

const scroller = (viewport: number, content: number, scrollLeft: number) => ({
  tagName: 'RN:ScrollView',
  clientWidth: viewport,
  scrollLeft,
  firstElementChild: { clientWidth: content, scrollLeft: 0 },
});

describe('mirroredError', () => {
  // Seen on an iPad: nine 300pt cells 12pt apart in a 1180pt window. `fromStart` is what React Native calls the scroll.
  it.each([
    [2496, 0, 880],
    [312, 1616, 312],
    [1248, 1000, 632],
  ])('puts a cell %i into the content, scrolled %i from its start, at %i', (inContent, fromStart, real) => {
    const measured = inContent - fromStart;
    expect(measured + mirroredError({ parentElement: scroller(1180, 2796, fromStart) })).toBe(real);
  });

  it('leaves out what scrolls up and down, and rows that fit', () => {
    const outer = { ...scroller(1180, 2796, 0), parentElement: null };
    const column = { ...scroller(300, 300, 0), parentElement: outer };
    expect(mirroredError({ parentElement: { clientWidth: 9, scrollLeft: 5, parentElement: column } })).toBe(-1616);
    expect(mirroredError({ parentElement: scroller(1180, 500, 0) })).toBe(0);
  });

  it('stops at a modal, which has its own window', () => {
    const modal = { tagName: 'RN:ModalHostView', clientWidth: 0, scrollLeft: 0, parentElement: scroller(1180, 2796, 0) };
    expect(mirroredError({ parentElement: modal })).toBe(0);
  });
});
