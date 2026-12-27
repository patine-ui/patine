import { lightTheme } from '@/core/theme/theme.constants';
import { getAlertAccent, getBottomMargin } from './alert.utils';

const { colors } = lightTheme;

describe('getAlertAccent', () => {
  it.each([
    ['default', colors.text],
    ['destructive', colors.danger],
    ['success', colors.success],
    ['warning', colors.warning],
  ] as const)('%s', (variant, accent) => {
    expect(getAlertAccent(colors, variant)).toBe(accent);
  });
});

describe('getBottomMargin', () => {
  it('takes the most specific margin given in points', () => {
    expect(getBottomMargin({ margin: 8, marginVertical: 12, marginBottom: 16 })).toBe(16);
    expect(getBottomMargin({ margin: 8, marginVertical: 12 })).toBe(12);
    expect(getBottomMargin({ marginBottom: '10%' })).toBe(0);
    expect(getBottomMargin(undefined)).toBe(0);
  });
});
