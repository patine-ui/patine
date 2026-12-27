import { lightTheme } from '@/core/theme/theme.constants';
import { TOGGLE_LOOK } from './toggle.constants';
import { getJoinedStyle, getToggleColors, toggleValue } from './toggle.utils';

const c = lightTheme.colors;

describe('getToggleColors', () => {
  it('takes the segmented thumb’s fill and full ink when pressed', () => {
    expect(getToggleColors(c, TOGGLE_LOOK, 'default', true)).toEqual({
      background: c.ripple,
      text: c.text,
      border: 'transparent',
    });
  });

  it('is clear with a quieter label when off, and outlined either way in the outline variant', () => {
    expect(getToggleColors(c, TOGGLE_LOOK, 'default', false)).toMatchObject({
      background: 'transparent',
      text: c.textSecondary,
      border: 'transparent',
    });
    expect(getToggleColors(c, TOGGLE_LOOK, 'outline', false)).toMatchObject({ background: 'transparent', border: c.border });
    expect(getToggleColors(c, TOGGLE_LOOK, 'outline', true).border).toBe(c.border);
  });
});

describe('toggleValue', () => {
  it('keeps one value in single mode, and clears it when pressed again', () => {
    expect(toggleValue('single', ['a'], 'b')).toEqual(['b']);
    expect(toggleValue('single', ['a'], 'a')).toEqual([]);
  });

  it('adds and removes in multiple mode', () => {
    expect(toggleValue('multiple', ['a'], 'b')).toEqual(['a', 'b']);
    expect(toggleValue('multiple', ['a', 'b'], 'a')).toEqual(['b']);
  });
});

describe('getJoinedStyle', () => {
  it('squares the inner corners and overlaps borders', () => {
    expect(getJoinedStyle(0, 3, false)).toEqual({ borderTopEndRadius: 0, borderBottomEndRadius: 0 });
    expect(getJoinedStyle(1, 3, false)).toEqual({
      borderTopStartRadius: 0,
      borderBottomStartRadius: 0,
      borderTopEndRadius: 0,
      borderBottomEndRadius: 0,
      marginStart: -1,
    });
    expect(getJoinedStyle(2, 3, true)).toEqual({ borderTopLeftRadius: 0, borderTopRightRadius: 0, marginTop: -1 });
  });

  it('leaves a lone button alone', () => {
    expect(getJoinedStyle(0, 1, false)).toEqual({});
  });
});
