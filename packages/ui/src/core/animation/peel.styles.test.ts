import type { layersOf as LayersOf, styles as Styles } from './peel.styles';

const SHEET = { width: 300, height: 400, corner: 'bottom-end', reveal: 150, grab: 64, open: false, disabled: false, still: false } as const;

/** What cuts the sheet off: its window, the turned box in it and the front's own corners. */
const cutsOn = (web: boolean) => {
  let cuts: unknown[] = [];
  jest.isolateModules(() => {
    jest.doMock('@/core/core.constants', () => ({
      ...jest.requireActual('@/core/core.constants'),
      IS_WEB: web,
    }));
    const { layersOf, styles } = require('./peel.styles') as { layersOf: typeof LayersOf; styles: typeof Styles };
    const { window, clip, clipOver } = layersOf(SHEET);
    cuts = [window, clip, clipOver, styles.cut].filter(Boolean).map((style) => (style as { overflow?: string }).overflow);
  });
  return cuts;
};

// `hidden` is a box that a browser may still scroll, to bring what is typed in into view.
it('cuts a sheet so that typing in it never moves it on the web', () => {
  expect(cutsOn(true)).toEqual(['clip', 'clip', 'clip', 'clip']);
});

it('cuts it the way a phone knows', () => {
  expect(cutsOn(false)).toEqual(['hidden', 'hidden', 'hidden']);
});
