import { AccessibilityInfo, Text as RNText, StyleSheet } from 'react-native';

import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { useContentColor } from '@/core/theme/ContentColor';
import { lightTheme } from '@/core/theme/theme.constants';
import { Button } from './Button';
import { STATUS_HOLD_MS } from './button.constants';
import type { ButtonProps } from './button.types';

const boxOf = (name: string) => StyleSheet.flatten(screen.getByRole('button', { name }).props.style);

/** Stands in for an Icon without a color: it shows the color it would draw in. */
const Swatch = () => <RNText testID="swatch">{useContentColor()}</RNText>;

describe('Button', () => {
  it("gives icons without their own color the variant's label color", async () => {
    await render(<Button startIcon={<Swatch />}>Save</Button>);
    expect(screen.getByTestId('swatch')).toHaveTextContent(lightTheme.colors.onPrimary);
    await render(
      <Button variant="outline" startIcon={<Swatch />} styles={{ label: { color: 'tomato' } }}>
        Save
      </Button>
    );
    expect(screen.getByTestId('swatch')).toHaveTextContent('tomato');
  });

  it('is a button named by its label, and presses', async () => {
    const onPress = jest.fn();
    await render(<Button onPress={onPress}>Save</Button>);
    await fireEvent.press(screen.getByRole('button', { name: 'Save' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('fills with the primary color by default', async () => {
    await render(<Button>Save</Button>);
    expect(boxOf('Save')).toMatchObject({
      backgroundColor: lightTheme.colors.primary,
      height: 44,
      borderRadius: lightTheme.radius.full,
    });
  });

  it('is a pill, and takes the corners of a theme with sharper ones', async () => {
    await render(<Button theme={{ radius: { md: 6 } }}>Save</Button>);
    expect(boxOf('Save').borderRadius).toBe(6);
  });

  it('draws the variant and size it is given', async () => {
    await render(
      <Button variant="outline" size="sm">
        Cancel
      </Button>
    );
    expect(boxOf('Cancel')).toMatchObject({ backgroundColor: 'transparent', borderColor: lightTheme.colors.border, height: 36 });
  });

  it('lifts a filled button on a shadow, and keeps a ghost button flat', async () => {
    await render(
      <>
        <Button>Save</Button>
        <Button variant="ghost">Skip</Button>
      </>
    );
    expect(boxOf('Save').boxShadow).toContain(lightTheme.shadows.sm);
    expect(boxOf('Skip').boxShadow).toBeUndefined();
  });

  it('sets the icon before a label in a socket, as near the start as the top, and leaves a ghost button’s plain', async () => {
    await render(
      <>
        <Button aria-label="Save" startIcon={<Swatch />}>
          Save
        </Button>
        <Button aria-label="Skip" variant="ghost" startIcon={<Swatch />}>
          Skip
        </Button>
      </>
    );
    expect(boxOf('Save').paddingStart).toBe(7);
    expect(boxOf('Skip').paddingStart).toBeUndefined();
  });

  it('grows a small button to a 44pt touch area', async () => {
    await render(<Button size="sm">Tiny</Button>);
    expect(screen.getByRole('button', { name: 'Tiny' }).props.hitSlop).toEqual({ top: 4, bottom: 4, left: 0, right: 0 });
  });

  it('blocks presses and says so while disabled or loading', async () => {
    const onPress = jest.fn();
    await render(
      <>
        <Button disabled onPress={onPress}>
          Off
        </Button>
        <Button loading onPress={onPress}>
          Busy
        </Button>
      </>
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Off' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Busy' }));
    expect(onPress).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Off' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Busy' })).toBeBusy();
  });

  it('takes an accessibility label for an icon button, and draws custom children as they are', async () => {
    await render(
      <Button size="icon" aria-label="Close">
        <RNText>×</RNText>
      </Button>
    );
    expect(screen.getByRole('button', { name: 'Close' })).toBeTruthy();
    expect(boxOf('Close')).toMatchObject({ width: 44, height: 44 });
  });

  it('shows a keyboard focus ring', async () => {
    await render(<Button>Focus me</Button>);
    await fireEvent(screen.getByRole('button', { name: 'Focus me' }), 'focus');
    expect(boxOf('Focus me')).toMatchObject({ outlineColor: lightTheme.colors.primary, outlineWidth: 2 });
    await fireEvent(screen.getByRole('button', { name: 'Focus me' }), 'blur');
    expect(boxOf('Focus me').outlineWidth).toBeUndefined();
  });

  it("leaves its one-line label a pixel each side, so rounding can't clip a glyph's overhang (RTL at 1x)", async () => {
    await render(<Button>حفظ</Button>);
    const label = StyleSheet.flatten(screen.getByText('حفظ').props.style);
    expect(label).toMatchObject({ paddingHorizontal: 1 });
    // A negative margin gave the pixels back: the button then sized the label's box to the bare text, the padding came
    // out of the text's room, and every label that fitted got an ellipsis.
    expect(label.marginHorizontal ?? 0).toBe(0);
  });

  it('styles its label through the `styles.label` slot', async () => {
    await render(<Button styles={{ label: { letterSpacing: 2 } }}>Save</Button>);
    expect(StyleSheet.flatten(screen.getByText('Save').props.style).letterSpacing).toBe(2);
  });
});

describe('Button with href', () => {
  it('is a link', async () => {
    await render(<Button href="/pricing">See pricing</Button>);
    expect(screen.getByRole('link', { name: 'See pricing' })).toBeTruthy();
  });
});

const Save = (props: ButtonProps) => <Button {...props}>Save</Button>;

describe('Button with a status', () => {
  const button = () => screen.getByRole('button', { name: 'Save' });

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });
  afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
  });

  it('shows each success of an app that takes the status away in between', async () => {
    const labels = { success: 'Saved' };
    const { rerender } = await render(<Save statusLabels={labels} />);
    for (let i = 0; i < 2; i++) {
      await rerender(<Save status="success" statusLabels={labels} />);
      expect(screen.getByText('Saved')).toBeTruthy();
      await act(async () => jest.advanceTimersByTime(STATUS_HOLD_MS));
      expect(screen.queryByText('Saved')).toBeNull();
      await rerender(<Save statusLabels={labels} />);
    }
  });

  it('works, says how it ended once, and is a button again after a moment', async () => {
    const say = jest.spyOn(AccessibilityInfo, 'announceForAccessibilityWithOptions').mockImplementation(() => {});
    const onPress = jest.fn();
    const labels = { success: 'Saved' };
    const { rerender } = await render(<Save status="idle" statusLabels={labels} onPress={onPress} />);
    await rerender(<Save status="pending" statusLabels={labels} onPress={onPress} />);
    expect(button()).toBeBusy();
    expect(button()).toBeDisabled();
    await fireEvent.press(button());
    expect(onPress).not.toHaveBeenCalled();

    await rerender(<Save status="success" statusLabels={labels} onPress={onPress} />);
    expect(say).toHaveBeenCalledTimes(1);
    expect(say).toHaveBeenCalledWith('Saved', { queue: true });
    expect(screen.getByText('Saved')).toBeTruthy();
    await fireEvent.press(button());
    expect(onPress).not.toHaveBeenCalled();

    await act(async () => jest.advanceTimersByTime(STATUS_HOLD_MS));
    expect(screen.queryByText('Saved')).toBeNull();
    await fireEvent.press(button());
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('can be pressed again as soon as it failed', async () => {
    const onPress = jest.fn();
    const { rerender } = await render(<Save status="pending" onPress={onPress} />);
    await rerender(<Save status="error" onPress={onPress} />);
    await fireEvent.press(button());
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('rests when it mounts with work that ended before', async () => {
    const say = jest.spyOn(AccessibilityInfo, 'announceForAccessibilityWithOptions').mockImplementation(() => {});
    await render(<Save status="success" statusLabels={{ success: 'Saved' }} />);
    expect(screen.queryByText('Saved')).toBeNull();
    expect(say).not.toHaveBeenCalled();
  });

  it('keeps `loading` as it was: a dimmed, disabled button', async () => {
    await render(<Save loading />);
    expect(button()).toBeDisabled();
    expect(boxOf('Save').opacity).toBeLessThan(1);
  });
});
