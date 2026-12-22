import { lightTheme } from '@/core/theme/theme.constants';
import { getPillColors, getRemoveColor, getRemoveLabel, isStrongPill } from './pill.utils';

const { colors } = lightTheme;

describe('getPillColors', () => {
  it('takes Badge’s colors, and the soft primary while on', () => {
    expect(getPillColors(colors, 'success').text).toBe(colors.success);
    expect(getPillColors(colors, 'success', true)).toMatchObject({ background: colors.primaryMuted, text: colors.primary });
  });
});

describe('getRemoveColor', () => {
  it('steps back on quiet pills only', () => {
    expect(getRemoveColor(colors, 'secondary')).toBe(colors.textSecondary);
    expect(getRemoveColor(colors, 'secondary', true)).toBe(colors.primary);
    expect(getRemoveColor(colors, 'default')).toBe(colors.onPrimary);
  });
});

describe('isStrongPill', () => {
  it('is the filled variants, unless they are on', () => {
    expect(isStrongPill('default')).toBe(true);
    expect(isStrongPill('outline')).toBe(false);
    expect(isStrongPill('default', true)).toBe(false);
  });
});

describe('getRemoveLabel', () => {
  it('names the pill by its label, its text, or neither', () => {
    expect(getRemoveLabel('Remove {tag}', 'Under fifty', 'Under $50')).toBe('Remove Under fifty');
    expect(getRemoveLabel('Remove {tag}', undefined, ['Under ', '$&'])).toBe('Remove Under $&');
    expect(getRemoveLabel('Remove {tag}', undefined, null)).toBe('Remove');
  });
});
