import { Text as RNText, StyleSheet } from 'react-native';

import { fireEvent, render, screen } from '@testing-library/react-native';

import { useContentColor } from '@/core/theme/ContentColor';
import { lightTheme } from '@/core/theme/theme.constants';
import { Pill } from './Pill';

const Glyph = () => <RNText testID="glyph">{useContentColor()}</RNText>;

describe('Pill', () => {
  it('is plain text without a handler', async () => {
    await render(
      <Pill variant="success" dot startIcon={<Glyph />}>
        Delivered
      </Pill>
    );
    expect(screen.getByText('Delivered')).toBeTruthy();
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByTestId('glyph')).toHaveTextContent(lightTheme.colors.success);
  });

  it('is a button that says whether it is on', async () => {
    const onPress = jest.fn();
    await render(
      <Pill onPress={onPress} selected>
        In stock
      </Pill>
    );
    const pill = screen.getByRole('button', { name: 'In stock' });
    expect(pill.props['aria-pressed']).toBe(true);
    expect(StyleSheet.flatten(pill.props.style).backgroundColor).toBe(lightTheme.colors.primaryMuted);
    await fireEvent.press(pill);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('has a ✕ of its own, named after it, that does not press the pill', async () => {
    const onPress = jest.fn();
    const onRemove = jest.fn();
    await render(
      <Pill onPress={onPress} onRemove={onRemove}>
        Under $50
      </Pill>
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Remove Under $50' }));
    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(onPress).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByRole('button', { name: 'Under $50' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('blocks both while disabled', async () => {
    const handler = jest.fn();
    await render(
      <Pill onPress={handler} onRemove={handler} removeLabel="Clear" disabled>
        Travel
      </Pill>
    );
    for (const name of ['Travel', 'Clear']) {
      const button = screen.getByRole('button', { name });
      expect(button).toBeDisabled();
      await fireEvent.press(button);
    }
    expect(handler).not.toHaveBeenCalled();
  });
});
