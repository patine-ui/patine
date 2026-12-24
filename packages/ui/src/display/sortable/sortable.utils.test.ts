import { formatPosition, moveItem, roomOf } from './sortable.utils';

it('moves an item without changing the array it was given', () => {
  const items = ['a', 'b', 'c'];
  expect(moveItem(items, 0, 2)).toEqual(['b', 'c', 'a']);
  expect(moveItem(items, 2, 0)).toEqual(['c', 'a', 'b']);
  expect(items).toEqual(['a', 'b', 'c']);
});

it('says a position', () => expect(formatPosition('Moved to {position} of {count}', 2, 4)).toBe('Moved to 2 of 4'));

it('reads the room round the rows from the nearest style that says it', () => {
  expect(roomOf({ padding: 4, paddingTop: 10, gap: 8 })).toEqual({ start: 10, gap: 8 });
  expect(roomOf({ padding: '5%' })).toEqual({ start: 0, gap: 0 });
  expect(roomOf(undefined)).toEqual({ start: 0, gap: 0 });
});
