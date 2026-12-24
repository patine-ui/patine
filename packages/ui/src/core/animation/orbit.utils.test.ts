import { orbitHead, orbitLength, orbitSpeed } from './orbit.utils';

const LAP = Array.from({ length: 401 }, (_, step) => step / 400);

it('runs one turn a lap, slow over the top and fast through the bottom', () => {
  expect(orbitHead(0)).toBe(0);
  expect(orbitHead(0.5)).toBeCloseTo(0.5);
  expect(orbitHead(1)).toBeCloseTo(1);
  expect(orbitSpeed(0)).toBeCloseTo(0.45);
  expect(orbitSpeed(0.5)).toBeCloseTo(1.55);
});

it('trails as long as it is fast', () => {
  expect(orbitLength(0)).toBeCloseTo(0.12);
  expect(orbitLength(0.5)).toBeCloseTo(0.38);
  for (const t of LAP) {
    expect(orbitLength(t)).toBeGreaterThanOrEqual(0.12 - 1e-9);
    expect(orbitLength(t)).toBeLessThanOrEqual(0.38 + 1e-9);
  }
});

it('never pulls its tail backward', () => {
  const tails = LAP.map((t) => orbitHead(t) - orbitLength(t));
  expect([...tails].sort((a, b) => a - b)).toEqual(tails);
});
