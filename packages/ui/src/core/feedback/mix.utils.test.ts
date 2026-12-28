import { createMix, lengthOf } from './mix.utils';

const sum = (levels: number[]) => levels.reduce((all, each) => all + each, 0);

it('leaves one sound, and two quiet ones, as they are', () => {
  const mix = createMix();
  expect(mix(0.3, 0.3, 100, 0)).toBe(0.3);
  expect(mix(0.3, 0.3, 100, 100)).toBe(0.3);
  const other = createMix();
  expect([other(0.1, 0.3, 100, 0), other(0.18, 0.3, 100, 0)]).toEqual([0.1, 0.18]);
});

it('keeps four at once near one, and each of them heard', () => {
  const mix = createMix();
  const four = [0, 5, 10, 15].map((now) => mix(0.3, 0.3, 300, now));
  expect(sum(four)).toBeLessThan(0.3 * 2.1);
  expect(Math.min(...four)).toBeCloseTo(0.3 * 0.35);
});

it('gives the room back as they fade', () => {
  const mix = createMix();
  mix(0.3, 0.3, 100, 0);
  expect(mix(0.3, 0.3, 100, 80)).toBeCloseTo(0.24);
});

it('knows how long a sound rings', () => {
  expect(
    lengthOf([
      { wave: 'sine', from: 400, decay: 70, gain: 1 },
      { wave: 'sine', from: 400, at: 62, decay: 330, gain: 1 },
    ])
  ).toBe(392);
});
