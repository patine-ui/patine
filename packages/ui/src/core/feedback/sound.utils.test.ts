import { SOUNDS } from './sound.constants';
import { synth } from './sound.utils';

afterEach(() => jest.restoreAllMocks());

it('makes a sound without working its loudness out again for every sample', () => {
  const exp = jest.spyOn(Math, 'exp');
  const samples = synth([{ wave: 'sine', from: 440, to: 220, decay: 1000, gain: 0.5 }]);
  expect(samples.length).toBeGreaterThan(20_000);
  expect(exp.mock.calls.length).toBeLessThan(10);
});

it('glides from one pitch to the other and fades to nothing', () => {
  const samples = synth([{ wave: 'square', from: 200, to: 800, decay: 1000, gain: 1 }]);
  const turnsIn = (from: number, to: number) => {
    let turns = 0;
    for (let i = from + 1; i < to; i++) if (Math.sign(samples[i] ?? 0) !== Math.sign(samples[i - 1] ?? 0)) turns++;
    return turns;
  };
  const tenth = Math.round(samples.length / 10);
  // Twice a wave, a tenth of a second long, around the pitch in its middle.
  expect(Math.abs(turnsIn(0, tenth) - 0.2 * 200 * 4 ** 0.05)).toBeLessThan(2);
  expect(Math.abs(turnsIn(samples.length - tenth, samples.length - 2) - 0.2 * 200 * 4 ** 0.95)).toBeLessThan(2);
  expect(Math.abs(samples[samples.length - 3] ?? 1)).toBeCloseTo(Math.exp(-5), 3);
});

it('keeps every built-in sound between -1 and 1', () => {
  for (const voices of Object.values(SOUNDS))
    for (const sample of synth(voices)) if (!(Math.abs(sample) <= 1)) throw new Error(`${sample}`);
});
