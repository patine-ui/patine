import { getCoreShape, getProgressRatio, getProgressWork } from './progress.utils';

describe('getCoreShape', () => {
  it('leaves a gap inside the ring, and is not there in a small one', () => {
    expect(getCoreShape(96, 10)).toEqual({ side: 96, ring: 0, core: 60 });
    expect(getCoreShape(48, 5)).toEqual({ side: 48, ring: 0, core: 30 });
    expect(getCoreShape(24, 2).core).toBe(0);
  });
});

describe('getProgressWork', () => {
  const work = (ratio: number | null, status?: 'idle' | 'pending' | 'success' | 'error', showCompletion = false) =>
    getProgressWork({ ratio, status, showCompletion });

  it('leaves a gauge a gauge', () => {
    expect(work(0.4)).toEqual({ state: 'known', at: 0.4, done: false, failed: false, waiting: false, ends: false });
    expect(work(1)).toMatchObject({ done: false, ends: false });
  });

  it('waits only for a known amount that is not full', () => {
    expect(work(0.4, 'pending').waiting).toBe(true);
    expect(work(1, 'pending').waiting).toBe(false);
    expect(work(null, 'pending')).toMatchObject({ waiting: false, state: 'unknown' });
  });

  it('fills to the end on success, and stops where it is on an error', () => {
    expect(work(0.4, 'success')).toMatchObject({ state: 'known', at: 1, done: true });
    expect(work(null, 'success')).toMatchObject({ state: 'known', at: 1 });
    expect(work(0.4, 'error')).toMatchObject({ state: 'held', at: 0.4, failed: true, done: false });
  });

  it('takes showCompletion for success when full', () => {
    expect(work(1, undefined, true)).toMatchObject({ done: true, ends: true });
    expect(work(0.9, undefined, true)).toMatchObject({ done: false, ends: true });
    expect(work(1, 'error', true)).toMatchObject({ done: false, failed: true });
  });
});

describe('getProgressRatio', () => {
  it('turns a value into a share of max', () => {
    expect(getProgressRatio(25, 100)).toBe(0.25);
    expect(getProgressRatio(3, 4)).toBe(0.75);
  });

  it('clamps to 0–1', () => {
    expect(getProgressRatio(-5, 100)).toBe(0);
    expect(getProgressRatio(150, 100)).toBe(1);
    expect(getProgressRatio(5, 0)).toBe(0);
  });

  it('is null while indeterminate', () => {
    expect(getProgressRatio(undefined, 100)).toBeNull();
    expect(getProgressRatio(null, 100)).toBeNull();
    expect(getProgressRatio(Number.NaN, 100)).toBeNull();
  });
});
