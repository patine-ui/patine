import { createActiveRow } from './activeRow';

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
