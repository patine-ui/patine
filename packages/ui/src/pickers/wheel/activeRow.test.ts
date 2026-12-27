import { createActiveRow } from './activeRow';

it('brings up the rows beside the band while a mouse is on the wheel', () => {
  const row = createActiveRow(2);
  expect(row.isUp(1)).toBe(false);
  row.hover(true);
  expect([0, 1, 2, 3, 4].filter(row.isUp)).toEqual([1, 3]);
  row.set(3);
  expect([0, 1, 2, 3, 4].filter(row.isUp)).toEqual([2, 4]);
  row.hover(false);
  expect(row.isUp(2)).toBe(false);
});

it('tells its listeners of another row only, until they stop listening', () => {
  const row = createActiveRow(2);
  const heard: number[] = [];
  const stop = row.subscribe(() => heard.push(row.get()));
  row.set(2);
  row.set(3);
  stop();
  row.set(4);
  expect(heard).toEqual([3]);
  expect(row.get()).toBe(4);
});
