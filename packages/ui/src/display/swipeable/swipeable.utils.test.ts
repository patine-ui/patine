import { lightTheme } from '@/core/theme/theme.constants';
import { getActionContent, getActionFill, getChip, insideOf, nearestSide, nextAction, sideOf, wayOf } from './swipeable.utils';

const { colors } = lightTheme;
const onPress = () => undefined;

it('puts the reading sides where the direction has them', () => {
  expect(wayOf('leading', false)).toBe(1);
  expect(wayOf('leading', true)).toBe(-1);
  expect(wayOf(null, true)).toBe(0);
  for (const rtl of [true, false]) for (const side of ['leading', 'trailing'] as const) expect(sideOf(wayOf(side, rtl), rtl)).toBe(side);
});

it('finds the side a mouse is nearer, or the other when that one is empty', () => {
  expect(nearestSide(100, 300, 1, 1)).toEqual({ way: 1, close: false });
  expect(nearestSide(280, 300, 1, 1)).toEqual({ way: -1, close: true });
  expect(nearestSide(20, 300, 0, 2)).toEqual({ way: -1, close: false });
  expect(nearestSide(20, 300, 0, 0)).toEqual({ way: 0, close: false });
});

it('walks the actions as they stand on screen, and off either end', () => {
  // On the right, the outermost (0) is the rightmost.
  expect(nextAction(1, 2, 1, -1)).toBe(0);
  expect(nextAction(1, 2, -1, -1)).toBeNull();
  expect(nextAction(0, 2, 1, 1)).toBe(1);
});

it('colours an action by its variant, or its own colour', () => {
  expect(getActionFill({ label: 'a', onPress }, colors)).toBe(colors.fill);
  expect(getActionContent({ label: 'a', onPress }, colors)).toBe(colors.text);
  expect(getActionFill({ label: 'a', variant: 'destructive', onPress }, colors)).toBe(colors.danger);
  expect(getActionContent({ label: 'a', color: 'teal', onPress }, colors)).toBe(colors.onMedia);
});

it('marks a neutral action with a handle, and one alone with a longer mark', () => {
  expect(getChip({ label: 'a', onPress }, false, colors)).toEqual({ height: 13, backgroundColor: colors.handle });
  expect(getChip({ label: 'a', variant: 'primary', onPress }, true, colors)).toEqual({ height: 24, backgroundColor: colors.primary });
});

describe('insideOf', () => {
  it('finds the row its own link or button, so the row is no second Tab stop', () => {
    const button = {};
    const querySelector = jest.fn(() => button);
    expect(insideOf({ querySelector })).toBe(button);
    // One that is out of the tab order, or a field with its own use for arrows, doesn't count.
    expect(querySelector).toHaveBeenCalledWith(
      'a[href]:not([tabindex="-1"]),button:not([tabindex="-1"]),[role="button"]:not([tabindex="-1"])'
    );
    expect(insideOf(null)).toBeNull();
  });
});
