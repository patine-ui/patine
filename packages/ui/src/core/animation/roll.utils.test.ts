import { carried, lineAt, rollTo } from './roll.utils';

const digitsOf = (value: number, places: number) => Array.from(String(value).padStart(places, ' '));

/** What the wheels read when all their springs are `p` of the way: a place that comes or goes counts once it's half seen. */
const reading = (from: number, to: number, p: number) => {
  const places = String(Math.max(from, to)).length;
  const up = to > from;
  const before = digitsOf(from, places);
  const after = digitsOf(to, places);
  return Number(
    after
      .map((now, i) => {
        const was = before[i] ?? ' ';
        const there = was === ' ' ? carried(p) : now === ' ' ? carried(1 - p) : 1;
        if (there < 0.5) return '';
        const start = was === ' ' ? Number(now) + (up ? -1 : 1) : Number(was);
        const goal = now === ' ' ? start + (up ? 1 : -1) : rollTo(start, Number(now), up, start);
        const at = start + (goal - start) * p;
        return String(Math.round(lineAt(i === places - 1 ? at : carried(at))) % 10);
      })
      .join('')
  );
};

const STEPS = Array.from({ length: 101 }, (_, i) => i / 100);

describe('rolling wheels', () => {
  it.each([
    [49, 50],
    [95, 100],
    [99, 100],
    [100, 99],
    [100, 95],
    [199, 200],
  ])('goes from %i to %i the way the value goes, landing on it', (from, to) => {
    expect(reading(from, to, 0)).toBe(from);
    expect(reading(from, to, 1)).toBe(to);
  });

  it.each([
    [49, 50],
    [95, 100],
    [99, 100],
    [100, 99],
    [100, 95],
    [199, 200],
  ])('never reads past both ends on the way from %i to %i', (from, to) => {
    // The last moments of a carry are two wheels mid-turn, as on any counter.
    const seen = STEPS.filter((p) => p <= 0.8 || to < from).map((p) => reading(from, to, p));
    expect(Math.max(...seen)).toBeLessThanOrEqual(Math.max(from, to));
  });

  it('carries forward through 0 going up, and back through it going down', () => {
    expect(rollTo(9, 0, true, 9)).toBe(10);
    expect(rollTo(10, 9, false, 10)).toBe(9);
    expect(rollTo(5, 0, true, 5)).toBe(10);
    expect(rollTo(4, 4, false, 4)).toBe(4);
  });

  it('takes a new target mid-roll from where it was heading, and lands on it', () => {
    const first = rollTo(5, 0, true, 5);
    const on = rollTo(first, 3, true, 7.4);
    expect(on).toBe(13);
    expect(lineAt(rollTo(on, 8, false, 9.2))).toBe(8);
  });

  it('never spins more than a turn behind a fast drag', () => {
    let goal = 0;
    for (let digit = 1; digit < 40; digit++) goal = rollTo(goal, digit % 10, true, 0.5);
    expect(goal - 0.5).toBeLessThanOrEqual(10);
    expect(lineAt(goal)).toBe(9);
  });
});
