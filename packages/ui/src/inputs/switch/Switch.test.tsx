import { type StyleProp, StyleSheet, type ViewStyle } from 'react-native';

import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Gesture, PointerType } from 'react-native-gesture-handler';

import { PatineProvider } from '@/core/theme/ThemeProvider';
import { Switch } from './Switch';

describe('Switch', () => {
  it('flips on its own, named by its label, with the label first', async () => {
    const onCheckedChange = jest.fn();
    await render(<Switch label="Wi-Fi" description="Join known networks" onCheckedChange={onCheckedChange} />);
    const toggle = screen.getByRole('switch', { name: 'Wi-Fi' });
    expect(toggle).not.toBeChecked();
    await fireEvent.press(toggle);
    expect(toggle).toBeChecked();
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(toggle.props.accessibilityHint).toBe('Join known networks');
  });

  it('follows a controlled value', async () => {
    const onCheckedChange = jest.fn();
    await render(<Switch label="Bluetooth" checked onCheckedChange={onCheckedChange} />);
    await fireEvent.press(screen.getByRole('switch', { name: 'Bluetooth' }));
    expect(onCheckedChange).toHaveBeenCalledWith(false);
    expect(screen.getByRole('switch', { name: 'Bluetooth' })).toBeChecked();
  });

  it('sits after its label by default, and before it with controlPosition="start"', async () => {
    const direction = (name: string) => StyleSheet.flatten(screen.getByRole('switch', { name }).props.style).flexDirection;
    await render(
      <>
        <Switch label="Default" />
        <Switch label="Start" controlPosition="start" />
      </>
    );
    expect(direction('Default')).toBe('row-reverse');
    expect(direction('Start')).toBe('row');
  });

  it('ignores presses and is announced busy while loading, keeping its state', async () => {
    const onCheckedChange = jest.fn();
    await render(<Switch label="Two-step verification" checked loading onCheckedChange={onCheckedChange} />);
    const toggle = screen.getByRole('switch', { name: 'Two-step verification' });
    expect(toggle).toBeBusy();
    expect(toggle).toBeChecked();
    await fireEvent.press(toggle);
    expect(onCheckedChange).not.toHaveBeenCalled();
    expect(toggle).toBeChecked();
  });

  it('slides its thumb toward the end in right to left', async () => {
    await render(
      <PatineProvider dir="rtl">
        <Switch label="Wi-Fi" defaultChecked />
      </PatineProvider>
    );
    type Node = { props: { style?: StyleProp<ViewStyle> }; children?: (Node | string)[] | null };
    const find = (node: Node | string): Node | undefined => {
      if (typeof node === 'string') return undefined;
      if (StyleSheet.flatten(node.props.style)?.start === 0) return node;
      for (const child of node.children ?? []) {
        const hit = find(child);
        if (hit) return hit;
      }
    };
    const thumb = find(screen.toJSON() as Node);
    const { transform } = StyleSheet.flatten(thumb?.props.style) as { transform: { translateX: number }[] };
    expect(transform[0]?.translateX).toBeLessThan(0);
  });

  it('follows a finger and flips once where it is let go, and springs back short of half way', async () => {
    const pan = jest.spyOn(Gesture, 'Pan');
    const onCheckedChange = jest.fn();
    await render(<Switch label="Wi-Fi" onCheckedChange={onCheckedChange} />);
    // Held still before letting go, so it isn't a flick.
    let now = Date.now();
    const clock = jest.spyOn(Date, 'now').mockImplementation(() => {
      now += 1000;
      return now;
    });
    const drag = async (by: number) => {
      for (const [name, translationX] of [
        ['onBegin', 0],
        ['onStart', 0],
        ['onUpdate', by],
        ['onFinalize', by],
      ] as const)
        await act(() => {
          const { handlers } = (pan.mock.results.slice(-1)[0] as { value: { handlers: Record<string, (e: object) => void> } }).value;
          handlers[name]?.({
            x: 5,
            y: 5,
            absoluteX: translationX,
            absoluteY: 0,
            translationX,
            translationY: 0,
            pointerType: PointerType.TOUCH,
          });
        });
    };
    await drag(4);
    expect(onCheckedChange).not.toHaveBeenCalled();
    await drag(18);
    expect(onCheckedChange.mock.calls).toEqual([[true]]);
    expect(screen.getByRole('switch')).toBeChecked();
    clock.mockRestore();
    pan.mockRestore();
  });
});
