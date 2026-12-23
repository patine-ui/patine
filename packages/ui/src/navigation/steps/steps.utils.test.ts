import { createTheme } from '@/core/theme/theme.utils';
import { STEPS_LOOK } from './steps.constants';
import { clampStep, formatStep, getStepColors, getStretch, stepStatus } from './steps.utils';

describe('steps utils', () => {
  it('marks steps before the current one done, and errors over all', () => {
    const step = { title: 'Pay' };
    expect([0, 1, 2].map((i) => stepStatus(step, i, 1))).toEqual(['complete', 'current', 'upcoming']);
    expect(stepStatus({ title: 'Pay', error: true }, 0, 2)).toBe('error');
  });

  it('covers the whole flow, one connector after the other', () => {
    expect([getStretch(0, 'after'), getStretch(1, 'before'), getStretch(1, 'after')]).toEqual([
      [0, 0.5],
      [0.5, 1],
      [1, 1.5],
    ]);
    expect(getStretch(1, 'down')).toEqual([1, 2]);
  });

  it('fills the caption and holds the step to the list', () => {
    expect(formatStep('Step {page} of {count}', 2, 4)).toBe('Step 2 of 4');
    expect(clampStep(9, 4)).toBe(4);
    expect(clampStep(-1, 4)).toBe(0);
  });

  it("draws the current step's ring and number in the shade of a light primary that reads", () => {
    const { colors } = createTheme({ colors: { primary: '#C4F82A' } });
    const step = getStepColors(colors, STEPS_LOOK, 'current');
    expect(step).toEqual({ fill: colors.background, border: colors.primaryText, ink: colors.primaryText });
    expect(colors.primaryText).not.toBe(colors.primary);
  });
});
