import { act, renderHook } from '@testing-library/react-native';

import type { DateDraft, TypedDateOptions } from '@/pickers/date/date.types';
import { useTypedDate } from './useTypedDate';

const JAN_8 = new Date(2027, 0, 8, 15, 30);
const JAN_14 = new Date(2027, 0, 14);
const JAN_22 = new Date(2027, 0, 22);

beforeAll(() => jest.useFakeTimers({ now: new Date(2026, 11, 30) }));
afterAll(() => jest.useRealTimers());

const setUp = async (options: Partial<TypedDateOptions> = {}) => {
  const onCommit = jest.fn();
  const base: TypedDateOptions = { value: null, range: false, locale: 'en-US', onCommit, ...options };
  const hook = await renderHook((value: DateDraft) => useTypedDate({ ...base, value }), { initialProps: base.value ?? null });
  const now = () => hook.result.current;
  const type = async (keys: string, at: 0 | 1 = 0) => {
    let hops = false;
    for (const key of keys)
      await act(async () => {
        hops = now().change(at, now().texts[at] + key);
      });
    return hops;
  };
  const set = (text: string, at: 0 | 1 = 0) =>
    act(async () => {
      now().change(at, text);
    });
  const run = (what: 'commit' | 'leave' | 'cancel') =>
    act(async () => {
      now()[what]();
    });
  return {
    onCommit,
    now,
    type,
    set,
    run,
    rerender: hook.rerender,
  };
};

describe('useTypedDate, one date', () => {
  it('confirms once, on commit, and never on the way there', async () => {
    const { onCommit, now, type, run } = await setUp();
    await type('01142027');
    expect(now()).toMatchObject({ texts: ['01/14/2027', ''], draft: JAN_14, follow: JAN_14, ready: true });
    expect(onCommit).not.toHaveBeenCalled();
    await run('commit');
    expect(onCommit.mock.calls).toEqual([[JAN_14]]);
  });

  it('is not ready, and says nothing, while unfinished', async () => {
    const { now, type } = await setUp({ value: JAN_8 });
    await type('1');
    expect(now()).toMatchObject({ texts: ['1', ''], ready: false, problem: undefined });
    const other = await setUp();
    await other.type('01/1');
    expect(other.now()).toMatchObject({ ready: false, problem: undefined });
  });

  it('says at once that a whole date is no good, and keeps the calendar on the last good one', async () => {
    const { now, set } = await setUp({ value: JAN_8, maxDate: JAN_22 });
    await set('01/14/2027');
    await set('02/15/2027');
    expect(now()).toMatchObject({ problem: 'Choose Jan 22, 2027 or earlier', draft: JAN_14, ready: false });
    await set('02/1');
    expect(now().problem).toBeUndefined();
  });

  it('says nothing of a part while the caret is in it, and all of it once the caret has left', async () => {
    const { now, set, run } = await setUp({ value: JAN_8 });
    const moveTo = (caret: number) => act(async () => now().moveCaret(0, caret));
    await set('01/1/2027');
    await set('01//2027');
    await set('01/0/2027');
    expect(now()).toMatchObject({ problem: undefined, ready: false });
    await moveTo(4);
    expect(now().problem).toBeUndefined();
    await moveTo(9);
    expect(now().problem).toBe('01/0/2027 isn’t a date');
    await set('01/05/2027');
    expect(now()).toMatchObject({ problem: undefined, draft: new Date(2027, 0, 5) });
    await set('01/0/2027');
    await run('commit');
    expect(now().problem).toBe('01/0/2027 isn’t a date');
    await set('01//2027');
    await set('01/0/2027');
    await run('leave');
    expect(now().note?.text).toBe('01/0/2027 isn’t a date');
  });

  it('waits for the second digit of a day that comes last', async () => {
    const { now, type } = await setUp({ locale: 'ja-JP' });
    await type('2027010');
    expect(now()).toMatchObject({ texts: ['2027/01/0', ''], problem: undefined });
    await type('0');
    expect(now().problem).toBe('2027/01/00 isn’t a date');
  });

  it('starts another date with a digit after the one there was', async () => {
    const { now, type } = await setUp({ value: JAN_8 });
    await type('01142027');
    expect(now()).toMatchObject({ texts: ['01/14/2027', ''], draft: JAN_14 });
  });

  it('on commit says what is wrong and confirms nothing', async () => {
    const { onCommit, now, set, run } = await setUp({ value: JAN_8 });
    await set('01/1');
    await run('commit');
    expect(now()).toMatchObject({ texts: ['01/1', ''], problem: '01/1 isn’t a date' });
    expect(onCommit).not.toHaveBeenCalled();
  });

  it('takes a year of two digits on commit, not while it is typed', async () => {
    const { onCommit, now, type, run } = await setUp();
    await type('011427');
    expect(now()).toMatchObject({ ready: true, draft: null, problem: undefined });
    await run('commit');
    expect(onCommit).toHaveBeenCalledWith(JAN_14);
  });

  it('confirms a good date when it is left, and only if it changed', async () => {
    const { onCommit, set, run } = await setUp({ value: JAN_8 });
    await run('leave');
    await set('01/08/2027');
    await run('leave');
    expect(onCommit).not.toHaveBeenCalled();
    await set('01/14/2027');
    await run('leave');
    expect(onCommit.mock.calls).toEqual([[JAN_14]]);
  });

  it('left unusable, gives the last date back with a calm word, until the value changes', async () => {
    const { onCommit, now, set, run, rerender } = await setUp({ value: JAN_8 });
    await set('02/30/2027');
    await run('leave');
    expect(now()).toMatchObject({ texts: ['01/08/2027', ''], note: { text: '02/30/2027 isn’t a date', wrong: false }, problem: undefined });
    expect(onCommit).not.toHaveBeenCalled();
    await act(async () => rerender(JAN_22));
    expect(now().note).toBeNull();
  });

  it('left unusable with no date to go back to, it is an error', async () => {
    const { now, type, run } = await setUp();
    await type('01/1');
    await run('leave');
    expect(now()).toMatchObject({ texts: ['', ''], note: { text: '01/1 isn’t a date', wrong: true } });
  });

  it('emptied, clears only where it may', async () => {
    const kept = await setUp({ value: JAN_8 });
    await kept.set('');
    expect(kept.now().ready).toBe(false);
    await kept.run('leave');
    expect(kept.now()).toMatchObject({ texts: ['01/08/2027', ''], note: null, problem: undefined });
    expect(kept.onCommit).not.toHaveBeenCalled();
    const cleared = await setUp({ value: JAN_8, clearable: true });
    await cleared.set('');
    expect(cleared.now().ready).toBe(true);
    await cleared.run('leave');
    expect(cleared.onCommit.mock.calls).toEqual([[null]]);
  });

  it('cancel puts everything back, and a day pressed wins over the text', async () => {
    const { onCommit, now, set, run } = await setUp({ value: JAN_8 });
    await set('01/1');
    await act(async () => now().pick(JAN_22));
    expect(now()).toMatchObject({ texts: ['01/22/2027', ''], draft: JAN_22, ready: true });
    await run('leave');
    expect(onCommit).not.toHaveBeenCalled();
    await set('01/14/2027');
    await run('cancel');
    expect(now()).toMatchObject({ texts: ['01/08/2027', ''], draft: JAN_8 });
  });
});

describe('useTypedDate, a range', () => {
  const value = { start: JAN_14, end: JAN_22 };

  it('goes on to the end after the last digit of a good start, and commits both at once', async () => {
    const { onCommit, now, type, run } = await setUp({ range: true });
    expect(await type('01142027')).toBe(true);
    expect(now()).toMatchObject({ draft: { start: JAN_14, end: null }, ready: false });
    await run('commit');
    expect(now().problem).toBeUndefined();
    expect(await type('01222027', 1)).toBe(false);
    expect(now()).toMatchObject({ draft: value, follow: JAN_22, ready: true });
    await run('commit');
    expect(onCommit.mock.calls).toEqual([[value]]);
  });

  it('on commit goes to the end that is missing, and asks for a start that is', async () => {
    const { now, type, set, run } = await setUp({ range: true });
    const goToEnd = jest.fn();
    now().goToEnd.current = goToEnd;
    await type('01142027');
    await run('commit');
    expect(goToEnd).toHaveBeenCalledTimes(1);
    expect(now().problem).toBeUndefined();
    await set('');
    await type('01222027', 1);
    await run('commit');
    expect(goToEnd).toHaveBeenCalledTimes(1);
    expect(now().problem).toBe('A range needs a start and an end');
  });

  it('fills both from one paste', async () => {
    const { now, set } = await setUp({ range: true });
    await set('1/14/2027 - 1/22/2027');
    expect(now()).toMatchObject({ texts: ['01/14/2027', '01/22/2027'], draft: value, follow: JAN_22 });
  });

  it('starts again when the start moves past the end', async () => {
    const { now, set } = await setUp({ range: true, value });
    await set('02/01/2027');
    expect(now()).toMatchObject({ texts: ['02/01/2027', ''], problem: undefined, ready: false });
  });

  it('left with one end, gives the last range back and says so', async () => {
    const { onCommit, now, set, run } = await setUp({ range: true, value });
    await set('02/01/2027');
    await run('leave');
    const text = 'A range needs a start and an end';
    expect(now()).toMatchObject({ texts: ['01/14/2027', '01/22/2027'], note: { text, wrong: false } });
    expect(onCommit).not.toHaveBeenCalled();
    const empty = await setUp({ range: true });
    await empty.type('01142027');
    await empty.run('leave');
    expect(empty.now()).toMatchObject({ texts: ['', ''], note: { text, wrong: true } });
  });

  it('says that an end is before its start, and keeps the range it had', async () => {
    const { onCommit, now, set, run } = await setUp({ range: true, value });
    await set('12/12/2026', 1);
    expect(now()).toMatchObject({ problem: 'The end is before the start', draft: value });
    await run('leave');
    expect(now()).toMatchObject({ texts: ['01/14/2027', '01/22/2027'], note: { text: 'The end is before the start' } });
    expect(onCommit).not.toHaveBeenCalled();
  });
});
