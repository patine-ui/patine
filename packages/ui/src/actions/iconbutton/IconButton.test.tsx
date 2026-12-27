import { Text as RNText, StyleSheet } from 'react-native';

import { fireEvent, render, screen } from '@testing-library/react-native';

import { useContentColor } from '@/core/theme/ContentColor';
import { lightTheme } from '@/core/theme/theme.constants';
import { IconButton } from './IconButton';

/** Stands in for an Icon without a color: it shows the color it would draw in. */
const Glyph = () => <RNText testID="glyph">{useContentColor()}</RNText>;

const boxOf = (name: string) => StyleSheet.flatten(screen.getByRole('button', { name }).props.style);

describe('IconButton', () => {
  it('is a button named by its label, and presses', async () => {
    const onPress = jest.fn();
    await render(
      <IconButton aria-label="Share" onPress={onPress}>
        <Glyph />
      </IconButton>
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Share' }));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('glyph')).toHaveTextContent(lightTheme.colors.onPrimary);
  });

  it.each([
    ['sm', 36],
    ['default', 44],
    ['lg', 52],
  ] as const)('is square at %s', async (size, side) => {
    await render(
      <IconButton aria-label="Share" size={size}>
        <Glyph />
      </IconButton>
    );
    expect(boxOf('Share')).toMatchObject({ width: side, height: side, borderRadius: lightTheme.radius.md });
  });

  it('is round when asked', async () => {
    await render(
      <IconButton aria-label="Share" shape="circle">
        <Glyph />
      </IconButton>
    );
    expect(boxOf('Share').borderRadius).toBe(lightTheme.radius.full);
  });

  it('ignores presses while disabled and while pending, and says it is busy', async () => {
    const onPress = jest.fn();
    const button = (props: object) => (
      <IconButton aria-label="Share" onPress={onPress} {...props}>
        <Glyph />
      </IconButton>
    );
    await render(button({ disabled: true }));
    expect(screen.getByRole('button', { name: 'Share' })).toBeDisabled();
    await fireEvent.press(screen.getByRole('button', { name: 'Share' }));
    await screen.rerender(button({ status: 'pending' }));
    expect(screen.getByRole('button', { name: 'Share' })).toBeBusy();
    await fireEvent.press(screen.getByRole('button', { name: 'Share' }));
    expect(onPress).not.toHaveBeenCalled();
  });
});
