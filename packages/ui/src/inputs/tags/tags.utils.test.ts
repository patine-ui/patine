import { addTags, countSeparators, matchSuggestions, mergeTags, splitTags, stepActive, tagKeyAction } from './tags.utils';

const labels = { duplicate: '{tag} is already added', max: 'You can add up to {max}' };

describe('splitTags', () => {
  it('cuts at separators, lines and tabs, and drops the empty pieces', () => {
    expect(splitTags(' design, ,code\nmotion\r\n\tUX research ', [','])).toEqual(['design', 'code', 'motion', 'UX research']);
    expect(splitTags('a;b,c', [';'])).toEqual(['a', 'b,c']);
  });

  it('counts separators', () => expect(countSeparators('a,b;c,', [',', ';'])).toBe(3));
});

describe('addTags', () => {
  it('adds what fits and hands back the rest with the first reason', () => {
    expect(addTags(['Design'], ['code', 'DESIGN', 'motion', 'type'], { max: 3, labels })).toEqual({
      tags: ['Design', 'code', 'motion'],
      added: ['code', 'motion'],
      refused: ['DESIGN', 'type'],
      message: 'DESIGN is already added',
    });
  });

  it('refuses a repeat inside the same list, and what `validate` turns down', () => {
    const validate = (tag: string) => (tag.length > 3 ? 'Too long' : undefined);
    expect(addTags([], ['ab', 'AB', 'abcd'], { validate, labels })).toMatchObject({ added: ['ab'], refused: ['AB', 'abcd'] });
    expect(addTags([], ['abcd'], { validate, labels }).message).toBe('Too long');
    expect(addTags(['a'], ['b'], { max: 1, labels }).message).toBe('You can add up to 1');
  });
});

describe('mergeTags', () => {
  const drawn = ['a', 'b', 'c'].map((tag) => ({
    tag,
    fresh: false,
    leaving: false,
  }));
  const look = (items: ReturnType<typeof mergeTags>) =>
    items.map(({ tag, fresh, leaving }) => `${tag}${fresh ? '+' : ''}${leaving ? '-' : ''}`);

  it('marks a new tag fresh, and leaves the removed ones in their places on the way out', () => {
    expect(look(mergeTags(drawn, ['a', 'b', 'c', 'd']))).toEqual(['a', 'b', 'c', 'd+']);
    expect(look(mergeTags(drawn, ['a', 'c']))).toEqual(['a', 'b-', 'c']);
    expect(look(mergeTags(drawn, ['c']))).toEqual(['a-', 'b-', 'c']);
    expect(look(mergeTags(drawn, []))).toEqual(['a-', 'b-', 'c-']);
  });

  it('brings back one that was leaving', () => {
    const leaving = mergeTags(drawn, ['a', 'c']);
    expect(look(mergeTags(leaving, ['a', 'c', 'b']))).toEqual(['a', 'c', 'b+']);
  });
});

describe('matchSuggestions', () => {
  it('leaves out added tags and puts those that start with the text first', () => {
    expect(matchSuggestions(['UI design', 'Design', 'Code'], [], 'des', 6)).toEqual(['Design', 'UI design']);
    expect(matchSuggestions(['UI design', 'Design', 'Code'], ['design'], '', 6)).toEqual(['UI design', 'Code']);
    expect(matchSuggestions(['a', 'b', 'c'], [], '', 2)).toEqual(['a', 'b']);
  });
});

describe('tagKeyAction', () => {
  it('moves between tags and on to the text, mirrored right to left', () => {
    expect(tagKeyAction('ArrowLeft', 0, 3, false)).toEqual({ remove: false, focus: 0 });
    expect(tagKeyAction('ArrowRight', 2, 3, false)).toEqual({ remove: false, focus: 3 });
    expect(tagKeyAction('ArrowRight', 2, 3, true)).toEqual({ remove: false, focus: 1 });
  });

  it('removes toward the start with Backspace and toward the end with Delete', () => {
    expect(tagKeyAction('Backspace', 2, 3, false)).toEqual({ remove: true, focus: 1 });
    expect(tagKeyAction('Backspace', 0, 3, false)).toEqual({ remove: true, focus: 1 });
    expect(tagKeyAction('Delete', 1, 3, false)).toEqual({ remove: true, focus: 2 });
    expect(tagKeyAction('a', 1, 3, false)).toBeNull();
  });
});

it('stepActive wraps around, and starts from either end', () => {
  expect(stepActive(-1, 1, 3)).toBe(0);
  expect(stepActive(-1, -1, 3)).toBe(2);
  expect(stepActive(2, 1, 3)).toBe(0);
  expect(stepActive(0, 1, 0)).toBe(-1);
});
