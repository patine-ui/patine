import { isLatched } from './hinge.utils';

it('catches only past the latch', () => {
  expect(isLatched(0, 0.62)).toBe(false);
  expect(isLatched(0.62, 0.62)).toBe(false);
  expect(isLatched(0.63, 0.62)).toBe(true);
});
