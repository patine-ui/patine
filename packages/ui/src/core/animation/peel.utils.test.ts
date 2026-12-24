import { cornerAtRest } from './peel.utils';

const SHEET = { width: 300, height: 200 };

it('lies at the end of the sheet, which is the left one from right to left', () => {
  expect(cornerAtRest({ ...SHEET, corner: 'bottom-end', rtl: false })).toEqual({ x: 300, y: 200 });
  expect(cornerAtRest({ ...SHEET, corner: 'top-end', rtl: true })).toEqual({ x: 0, y: 0 });
});
