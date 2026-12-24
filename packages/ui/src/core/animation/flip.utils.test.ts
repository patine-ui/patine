import { lowerFace } from './flip.utils';

it('turns from the whole face it has passed', () => {
  expect(lowerFace(2)).toBe(2);
  expect(lowerFace(2.4)).toBe(2);
});
