import { DEFAULT_LABELS } from '@/core/theme/labels.constants';
import { describeGroup, getAvatarBox, getInitials, getStatusBox, splitAvatars, toAvatarSize, toImageSource } from './avatar.utils';

describe('getInitials', () => {
  it.each([
    ['Ada Lovelace', 'AL'],
    ['Grace Brewster Murray Hopper', 'GH'],
    ['Cher', 'C'],
    ['  spaced   out  ', 'so'],
    ['', ''],
    [undefined, ''],
  ])('%s → %s', (name, initials) => {
    expect(getInitials(name)).toBe(initials);
  });
});

describe('toAvatarSize / toImageSource', () => {
  it('maps named sizes and keeps numbers', () => {
    expect(toAvatarSize('lg')).toBe(56);
    expect(toAvatarSize(24)).toBe(24);
  });

  it('wraps a URL in a source', () => {
    expect(toImageSource('https://x.dev/a.png')).toEqual({ uri: 'https://x.dev/a.png' });
    expect(toImageSource(undefined)).toBeUndefined();
  });
});

describe('getAvatarBox', () => {
  it('keeps a small square a square, and a large one to the theme’s corners', () => {
    expect(getAvatarBox(32, false, 16).borderRadius).toBeCloseTo(9.6);
    expect(getAvatarBox(96, false, 16).borderRadius).toBe(16);
    expect(getAvatarBox(32, true, 16).borderRadius).toBe(16);
  });
});

describe('splitAvatars', () => {
  it('keeps all within max, and leaves the last slot for +N past it', () => {
    expect(splitAvatars([1, 2, 3], 3)).toEqual({ shown: [1, 2, 3], rest: 0 });
    expect(splitAvatars([1, 2, 3, 4, 5], 3)).toEqual({ shown: [1, 2], rest: 3 });
    expect(splitAvatars([1, 2, 3], undefined)).toEqual({ shown: [1, 2, 3], rest: 0 });
  });
});

describe('describeGroup', () => {
  it('lists the names and counts the rest', () => {
    const words = DEFAULT_LABELS.avatar;
    expect(describeGroup(['Maya', 'Daniel'], 0, words)).toBe('Maya and Daniel');
    expect(describeGroup(['Maya'], 0, words)).toBe('Maya');
    expect(describeGroup(['Maya', 'Daniel'], 3, words)).toBe('Maya, Daniel and 3 others');
    expect(describeGroup(['Maya'], 1, words)).toBe('Maya and 1 other');
  });

  it('speaks the provider’s language', () => {
    const words = { pair: '{names} y {last}', others: (names: string, count: number) => `${names} y ${count} más` };
    expect(describeGroup(['Maya', 'Daniel'], 0, words)).toBe('Maya y Daniel');
    expect(describeGroup(['Maya'], 2, words)).toBe('Maya y 2 más');
  });
});

describe('getStatusBox', () => {
  it('grows with the avatar up to a cap, then stays on the edge of the circle', () => {
    expect(getStatusBox(32)).toMatchObject({ width: 14, bottom: -2 });
    expect(getStatusBox(56)).toMatchObject({ width: 19, bottom: -2 });
    expect(getStatusBox(128)).toMatchObject({ width: 20, bottom: 8, end: 8 });
  });
});
