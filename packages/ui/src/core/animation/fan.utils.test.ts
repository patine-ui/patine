import { fanStep } from './fan.utils';

it('keeps its step until the items would pass the spread', () => {
  expect(fanStep(1, 78, 22)).toBe(0);
  expect(fanStep(3, 78, 22)).toBe(22);
  expect(fanStep(7, 78, 22)).toBe(13);
});
