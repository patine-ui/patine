import { Profiler, useState } from 'react';
import { Linking, StyleSheet, Text } from 'react-native';

import { fireEvent, render, screen } from '@testing-library/react-native';

import { DISABLED_OPACITY, FOCUS_RING } from '@/core/a11y/a11y.constants';
import * as feel from '@/core/animation/feel.utils';
import { PatineProvider } from '@/core/theme/ThemeProvider';
import { lightTheme } from '@/core/theme/theme.constants';
import { Touchable } from './Touchable';

describe('Touchable', () => {
  it('leaves the Tab order with focusable={false}, on the web too', async () => {
    await render(<Touchable role="button" aria-label="Later" focusable={false} testID="touch" />);
    expect(screen.getByTestId('touch').props).toMatchObject({ focusable: false });
  });

  it('keeps the caller’s press and hover handlers alongside its own', async () => {
    const onPress = jest.fn();
    const onPressIn = jest.fn();
    const onHoverIn = jest.fn();
    await render(
      <Touchable theme={lightTheme} onPress={onPress} onPressIn={onPressIn} onHoverIn={onHoverIn} role="button">
        <Text>Apple</Text>
      </Touchable>
    );
    const button = screen.getByRole('button');
    await fireEvent(button, 'pressIn', { nativeEvent: { pageX: 0, pageY: 0 } });
    await fireEvent(button, 'hoverIn');
    await fireEvent.press(button);
    expect(onPressIn).toHaveBeenCalled();
    expect(onHoverIn).toHaveBeenCalled();
    expect(onPress).toHaveBeenCalled();
  });

  it('answers a mouse only when a press does something', async () => {
    const ease = jest.spyOn(feel, 'easeTo');
    const tints = () => ease.mock.calls.filter(([, target]) => target === 1).length;
    const { rerender } = await render(<Touchable role="button" aria-label="Save" />);
    await fireEvent(screen.getByRole('button'), 'hoverIn');
    expect(tints()).toBe(0);
    await fireEvent(screen.getByRole('button'), 'hoverOut');

    await rerender(<Touchable role="button" aria-label="Save" onPress={() => {}} />);
    await fireEvent(screen.getByRole('button'), 'hoverIn');
    expect(tints()).toBe(1);
    ease.mockRestore();
  });

  it.each([12, '50%', 'var(--radius)'])('keeps its tint inside its own corners: %s', async (borderRadius) => {
    await render(<Touchable role="button" aria-label="Save" onPress={() => {}} style={{ borderRadius }} />);
    const button = screen.getByRole('button');
    await fireEvent(button, 'hoverIn');
    const [tint] = button.children as (typeof button)[];
    expect(StyleSheet.flatten(tint?.props.style)).toMatchObject({ borderRadius, overflow: 'hidden' });
  });

  it('renders state-driven children and ignores presses when disabled', async () => {
    const onPress = jest.fn();
    await render(
      <Touchable theme={lightTheme} disabled ripple={false} onPress={onPress} role="button">
        {({ pressed }) => <Text>{pressed ? 'down' : 'up'}</Text>}
      </Touchable>
    );
    expect(screen.getByText('up')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button'));
    expect(onPress).not.toHaveBeenCalled();
  });

  it('draws the focus ring on keyboard focus, before the caller’s style', async () => {
    await render(
      <Touchable theme={lightTheme} role="button" style={{ outlineOffset: 5 }}>
        <Text>Apple</Text>
      </Touchable>
    );
    const button = screen.getByRole('button');
    expect(StyleSheet.flatten(button.props.style).outlineWidth).toBeUndefined();
    await fireEvent(button, 'focus');
    const ring = StyleSheet.flatten(screen.getByRole('button').props.style);
    expect(ring.outlineColor).toBe(lightTheme.colors.primary);
    expect(ring.outlineWidth).toBe(FOCUS_RING.width);
    expect(ring.outlineOffset).toBe(5);
    await fireEvent(button, 'blur');
    expect(StyleSheet.flatten(screen.getByRole('button').props.style).outlineWidth).toBeUndefined();
  });

  it('draws the ring inside with focusRing="inset", and none with focusRing={false}', async () => {
    await render(
      <>
        <Touchable theme={lightTheme} role="tab" focusRing="inset">
          <Text>Inset</Text>
        </Touchable>
        <Touchable theme={lightTheme} role="link" focusRing={false}>
          <Text>None</Text>
        </Touchable>
      </>
    );
    await fireEvent(screen.getByRole('tab'), 'focus');
    await fireEvent(screen.getByRole('link'), 'focus');
    expect(StyleSheet.flatten(screen.getByRole('tab').props.style).outlineOffset).toBe(-FOCUS_RING.width);
    expect(StyleSheet.flatten(screen.getByRole('link').props.style).outlineWidth).toBeUndefined();
  });

  it('announces and dims a disabled control, and the caller’s style can change the dim', async () => {
    await render(
      <>
        <Touchable theme={lightTheme} role="button" disabled>
          <Text>Off</Text>
        </Touchable>
        <Touchable theme={lightTheme} role="link" disabled style={{ opacity: 1 }}>
          <Text>Own</Text>
        </Touchable>
      </>
    );
    const button = screen.getByRole('button');
    expect(button.props.accessibilityState?.disabled).toBe(true);
    expect(StyleSheet.flatten(button.props.style).opacity).toBe(DISABLED_OPACITY);
    expect(StyleSheet.flatten(screen.getByRole('link').props.style).opacity).toBe(1);
  });

  it('grows a small control to 44pt on phones, keeps an explicit hitSlop, and adds none on the web', async () => {
    const tree = (platform: 'ios' | 'web') => (
      <PatineProvider platform={platform}>
        <Touchable theme={lightTheme} role="button" style={{ width: 28, height: 28 }}>
          <Text>Small</Text>
        </Touchable>
        <Touchable theme={lightTheme} role="link" hitSlop={3} style={{ width: 28, height: 28 }}>
          <Text>Own</Text>
        </Touchable>
      </PatineProvider>
    );
    await render(tree('ios'));
    expect(screen.getByRole('button').props.hitSlop).toEqual({ top: 8, bottom: 8, left: 8, right: 8 });
    expect(screen.getByRole('link').props.hitSlop).toBe(3);
    await render(tree('web'));
    expect(screen.getByRole('button').props.hitSlop).toBeUndefined();
  });

  it('passes focusVisible to a style function', async () => {
    const style = jest.fn(() => null);
    await render(
      <Touchable theme={lightTheme} role="button" style={style}>
        <Text>Card</Text>
      </Touchable>
    );
    await fireEvent(screen.getByRole('button'), 'focus');
    expect(style).toHaveBeenLastCalledWith(expect.objectContaining({ focusVisible: true }));
  });
});

describe('Touchable with href', () => {
  afterEach(() => jest.restoreAllMocks());

  it('is a link that opens its address after onPress on iOS and Android', async () => {
    const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
    const onPress = jest.fn();
    await render(
      <Touchable role="button" href="https://patine.dev" onPress={onPress}>
        <Text>Docs</Text>
      </Touchable>
    );
    await fireEvent.press(screen.getByRole('link', { name: 'Docs' }));
    expect(onPress).toHaveBeenCalled();
    expect(open).toHaveBeenCalledWith('https://patine.dev');
  });

  it('stays put when onPress prevents it', async () => {
    const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined).mockClear();
    await render(
      <Touchable role="link" href="/next" onPress={(e) => e.preventDefault()}>
        <Text>Next</Text>
      </Touchable>
    );
    let prevented = false;
    const event = {
      preventDefault: () => {
        prevented = true;
      },
      isDefaultPrevented: () => prevented,
    };
    await fireEvent.press(screen.getByRole('link'), event);
    expect(open).not.toHaveBeenCalled();
  });
});

let mounts = 0;
const Counter = () => {
  const [count] = useState(() => ++mounts);
  return <Text>{`Mounted ${count}`}</Text>;
};

const Retry = () => {
  const [failed, setFailed] = useState(true);
  return failed ? (
    <Touchable role="button" pressScale onPress={() => setFailed(false)}>
      <Text>Retry</Text>
    </Touchable>
  ) : (
    <Text>Sent</Text>
  );
};

describe('Touchable at its first press', () => {
  it('draws no feedback layers until then, and keeps what is inside mounted', async () => {
    mounts = 0;
    await render(
      <Touchable role="button" aria-label="Save">
        <Counter />
      </Touchable>
    );
    const button = screen.getByRole('button');
    expect(button.children).toHaveLength(1);
    await fireEvent(button, 'pressIn', { nativeEvent: { pageX: 0, pageY: 0 } });
    expect(screen.getByRole('button')).toBe(button);
    expect(button.children).toHaveLength(2);
    expect(screen.getByText('Mounted 1')).toBeTruthy();
    await fireEvent(button, 'pressOut');
    expect(button.children).toHaveLength(2);
    expect(mounts).toBe(1);
  });

  it('can unmount on its own press', async () => {
    await render(<Retry />);
    const button = screen.getByRole('button');
    await fireEvent(button, 'pressIn', { nativeEvent: { pageX: 0, pageY: 0 } });
    await fireEvent.press(button);
    expect(screen.getByText('Sent')).toBeTruthy();
  });

  it('moves with pressFeel only when a press does something', async () => {
    const transformOf = () => JSON.stringify(StyleSheet.flatten(screen.getByRole('button').props.style).transform);
    const make = (onPress?: () => void) => <Touchable role="button" pressFeel onPress={onPress} />;
    const { rerender } = await render(make(jest.fn()));
    await fireEvent(screen.getByRole('button'), 'pressIn', { nativeEvent: { pageX: 0, pageY: 0 } });
    expect(transformOf()).toContain('0.965');
    await rerender(make());
    await rerender(make());
    expect(transformOf()).toContain('"scale":1}');
  });

  it('is not drawn again for a press that only moves it', async () => {
    const draws = jest.fn();
    await render(
      <Profiler id="touch" onRender={draws}>
        <Touchable role="button" pressFeel ripple={false} onPress={jest.fn()} />
      </Profiler>
    );
    draws.mockClear();
    const button = screen.getByRole('button');
    await fireEvent(button, 'pressIn', { nativeEvent: { pageX: 0, pageY: 0 } });
    await fireEvent.press(button);
    await fireEvent(button, 'pressOut');
    expect(draws).not.toHaveBeenCalled();
  });
});
