import { createListNav, stepRow } from './listNav';

describe('stepRow', () => {
  const canPick = (index: number) => ![0, 3].includes(index);

  it('skips headers and disabled rows, and stays at the ends', () => {
    expect(stepRow(-1, 1, 5, canPick)).toBe(1);
    expect(stepRow(2, 1, 5, canPick)).toBe(4);
    expect(stepRow(4, 1, 5, canPick)).toBe(4);
    expect(stepRow(1, -1, 5, canPick)).toBe(1);
  });
});

describe('createListNav', () => {
  it('tells its listeners about a new row only', () => {
    const nav = createListNav('list');
    const listener = jest.fn();
    const stop = nav.subscribe(listener);
    nav.publish(2);
    nav.publish(2);
    expect(listener).toHaveBeenCalledTimes(1);
    stop();
    nav.publish(3);
    expect(listener).toHaveBeenCalledTimes(1);
  });
});
