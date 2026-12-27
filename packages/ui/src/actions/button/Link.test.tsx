import { Linking, StyleSheet, Text } from 'react-native';

import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { lightTheme } from '@/core/theme/theme.constants';
import { CopyButton } from './CopyButton';
import { Fab } from './Fab';
import { Link } from './Link';

describe('Link', () => {
  it('is a link that opens its href on native', async () => {
    const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
    await render(<Link href="https://patine.dev">Docs</Link>);
    await fireEvent.press(screen.getByRole('link', { name: 'Docs' }), { isDefaultPrevented: () => false });
    expect(open).toHaveBeenCalledWith('https://patine.dev');
    open.mockRestore();
  });

  it('runs onPress and marks external links', async () => {
    const onPress = jest.fn();
    await render(
      <Link onPress={onPress} external>
        Status
      </Link>
    );
    await fireEvent.press(screen.getByRole('link'), { isDefaultPrevented: () => false });
    expect(onPress).toHaveBeenCalled();
    expect(screen.getByRole('link')).toHaveTextContent('Status ↗\uFE0E');
  });
});

describe('Link’s ink', () => {
  const look = () => StyleSheet.flatten(screen.getByRole('link').props.style);

  it('is the text’s own, with a quiet underline, and takes the accent when asked', async () => {
    const { rerender } = await render(<Link href="https://patine.dev">Terms</Link>);
    expect(look()).toMatchObject({
      color: lightTheme.colors.text,
      textDecorationLine: 'underline',
      textDecorationColor: lightTheme.colors.outline,
    });
    await rerender(
      <Link href="https://patine.dev" color="primary" underline="none">
        Terms
      </Link>
    );
    expect(look().color).toBe(lightTheme.colors.primary);
    expect(look().textDecorationLine).toBeUndefined();
  });

  it('steps back while held', async () => {
    await render(<Link onPress={jest.fn()}>Terms</Link>);
    await fireEvent(screen.getByRole('link'), 'pressIn');
    expect(look().color).toBe(lightTheme.colors.textSecondary);
    await fireEvent(screen.getByRole('link'), 'pressOut');
    expect(look().color).toBe(lightTheme.colors.text);
  });
});

describe('Fab', () => {
  it('is a named button that can float in a corner', async () => {
    const onPress = jest.fn();
    await render(<Fab icon={<Text>+</Text>} aria-label="New message" placement="bottomEnd" onPress={onPress} />);
    const fab = screen.getByRole('button', { name: 'New message' });
    expect(fab).toHaveStyle({ position: 'absolute', bottom: 16, end: 16 });
    await fireEvent.press(fab);
    expect(onPress).toHaveBeenCalled();
  });

  it('answers a press by moving, not with a tint that its strong fill would hide', async () => {
    await render(<Fab icon={<Text>+</Text>} aria-label="New message" onPress={() => {}} />);
    const fab = screen.getByRole('button', { name: 'New message' });
    expect(StyleSheet.flatten(fab.props.style).transform).toEqual([{ translateY: -0 }, { scale: 1 }]);
  });
});

describe('CopyButton', () => {
  it('copies the value and says so', async () => {
    const onCopy = jest.fn();
    await render(<CopyButton value="sk_test_123" onCopy={onCopy} />);
    await act(async () => {
      fireEvent.press(screen.getByRole('button', { name: 'Copy' }));
    });
    expect(onCopy).toHaveBeenCalledWith('sk_test_123');
    expect(screen.getByRole('button', { name: 'Copied' })).toBeTruthy();
  });

  it('says nothing when the copy was refused, or there is no clipboard', async () => {
    const press = () =>
      act(async () => {
        fireEvent.press(screen.getByRole('button', { name: 'Copy' }));
      });
    const { rerender } = await render(<CopyButton value="a" onCopy={() => Promise.reject(new Error('denied'))} />);
    await press();
    expect(screen.queryByRole('button', { name: 'Copied' })).toBeNull();
    await rerender(<CopyButton value="a" />);
    await press();
    expect(screen.queryByRole('button', { name: 'Copied' })).toBeNull();
  });
});
