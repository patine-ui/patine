import { getCompletionPlan, getCompletionShape, getMarkScale } from './completion.utils';

describe('getCompletionShape', () => {
  it.each([
    ['sm', { side: 28, ring: 2, core: 20 }],
    ['md', { side: 48, ring: 3, core: 34 }],
    ['lg', { side: 72, ring: 4, core: 52 }],
    [24, { side: 24, ring: 2, core: 16 }],
    [120, { side: 120, ring: 7, core: 86 }],
  ] as const)('%s', (size, shape) => expect(getCompletionShape(size)).toEqual(shape));

  it('gives a small core a larger mark for its size', () => {
    expect(getMarkScale(20) * 18).toBeCloseTo(14);
    expect(getMarkScale(52) * 18).toBeCloseTo(29.12);
  });
});

describe('getCompletionPlan', () => {
  it('closes a ring that runs, and draws one from nothing in less time', () => {
    expect(getCompletionPlan('pending', 'success')).toMatchObject({ ring: 'closed', ringMs: 420, core: 300, land: 420, mark: 440 });
    expect(getCompletionPlan('idle', 'success')).toMatchObject({ ring: 'closed', ringMs: 240, core: 140, land: 240, mark: 260 });
  });

  it('says a failure at once, and is done with it sooner', () => {
    const failed = getCompletionPlan('pending', 'error');
    expect(failed).toMatchObject({ ring: 'drained', track: 110, core: 200, land: 0 });
    expect(failed.mark).toBeLessThan(getCompletionPlan('pending', 'success').mark);
    expect(getCompletionPlan('idle', 'error')).toMatchObject({ ring: 'off', core: 60, land: 0 });
  });

  it('lets one end leave before the other comes', () => {
    expect(getCompletionPlan('error', 'success')).toMatchObject({ ringDelay: 160, core: 300, land: 400, mark: 420 });
    expect(getCompletionPlan('success', 'error')).toMatchObject({ ring: 'drained', ringMs: 200, core: 320, land: 0 });
  });

  it('is still for one it mounts with, and waits for no ring where there is none', () => {
    expect(getCompletionPlan(undefined, 'success')).toMatchObject({ ring: 'closed', core: 0, mark: 0 });
    expect(getCompletionPlan('idle', 'success', true)).toMatchObject({ core: 0, land: 0, mark: 120 });
  });
});
