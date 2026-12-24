import { lightTheme } from '@/core/theme/theme.constants';
import { BUTTON_LOOK, MARK_STROKES } from './button.constants';
import { getButtonBox, getButtonColors, isRaisedVariant, weighStroke } from './button.utils';

const { colors } = lightTheme;

describe('getButtonColors', () => {
  it.each([
    ['default', colors.primary, colors.onPrimary, 'transparent'],
    ['secondary', colors.fill, colors.text, 'transparent'],
    ['outline', 'transparent', colors.text, colors.border],
    ['ghost', 'transparent', colors.text, 'transparent'],
    ['destructive', colors.danger, colors.onDanger, 'transparent'],
    ['link', 'transparent', colors.text, 'transparent'],
  ] as const)('%s', (variant, background, text, border) => {
    expect(getButtonColors(colors, variant)).toEqual({ background, text, border });
  });
});

describe('weighStroke', () => {
  it('keeps the check whole at its elbow, at every weight', () => {
    const [short, long] = MARK_STROKES.success;
    for (const weight of [2, 3, 4]) {
      const along = (angle: number, by: number) =>
        [by * Math.cos((angle * Math.PI) / 180), by * Math.sin((angle * Math.PI) / 180)] as const;
      const a = weighStroke(short, weight);
      const b = weighStroke(long, weight);
      const [ax, ay] = along(short.angle, a.length - weight / 2);
      const [bx, by] = along(long.angle, weight / 2);
      expect(a.x + ax).toBeCloseTo(b.x + bx, 1);
      expect(a.y + ay).toBeCloseTo(b.y + by, 1);
    }
  });
});

describe('getButtonBox', () => {
  it('takes the height and padding of the size', () => {
    expect(getButtonBox(BUTTON_LOOK, 'lg')).toEqual({ height: 52, width: undefined, paddingHorizontal: 24 });
  });

  it('makes an icon button a square of the default height', () => {
    expect(getButtonBox(BUTTON_LOOK, 'icon')).toEqual({ height: 44, width: 44, paddingHorizontal: 0 });
  });

  it('makes icon-sm and icon-lg squares as tall as sm and lg', () => {
    expect(getButtonBox(BUTTON_LOOK, 'icon-sm')).toMatchObject({ height: 36, width: 36 });
    expect(getButtonBox(BUTTON_LOOK, 'icon-lg')).toMatchObject({ height: 52, width: 52 });
  });
});

describe('isRaisedVariant', () => {
  it('lifts filled and outlined buttons, and keeps ghost and link flat', () => {
    expect(['default', 'secondary', 'outline', 'destructive'].every((v) => isRaisedVariant(v as never))).toBe(true);
    expect(isRaisedVariant('ghost')).toBe(false);
    expect(isRaisedVariant('link')).toBe(false);
  });
});
