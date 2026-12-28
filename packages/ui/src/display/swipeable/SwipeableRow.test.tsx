import { Text } from 'react-native';

import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { PatineProvider } from '@/core/theme/ThemeProvider';
import { SwipeableRow } from './SwipeableRow';
import type { SwipeableRowProps } from './swipeable.types';

interface Pan {
  handlers: Record<string, (event: object, ok?: boolean) => void>;
  config: { enabled?: boolean };
}
const mockGestures = new Map<string, Pan>();
jest.mock('@/core/animation/drag', () => {
  const { View } = jest.requireActual('react-native');
  return {
    ...jest.requireActual('@/core/animation/drag'),
    DragArea: ({ children, gesture }: { children: React.ReactElement<{ testID: string }>; gesture: unknown }) => {
      mockGestures.set(children.props.testID, gesture as Pan);
      return <View>{children}</View>;
    },
  };
});

const event = (translationX: number, velocityX = 0) => ({
  x: 100,
  y: 20,
  absoluteX: 100,
  absoluteY: 20,
  translationX,
  translationY: 0,
  velocityX,
  velocityY: 0,
});
const settled = () =>
  act(async () => {
    await new Promise((done) => setTimeout(() => done(null), 5));
  });

// The hand takes 200 ms: on the real clock the move takes 0 or 1 ms, and 1 is a flick.
const swipe = async (id: string, dx: number, velocity = 0) => {
  const start = Date.now();
  const clock = jest.spyOn(Date, 'now').mockReturnValue(start);
  await act(async () => {
    const { handlers } = mockGestures.get(id) as Pan;
    handlers.onBegin?.(event(0));
    handlers.onStart?.(event(0));
    clock.mockReturnValue(start + 200);
    handlers.onUpdate?.(event(dx));
    handlers.onEnd?.(event(dx, velocity), true);
    handlers.onFinalize?.(event(dx, velocity), true);
  });
  clock.mockRestore();
  await settled();
};

const Row = (props: Partial<SwipeableRowProps>) => (
  <SwipeableRow testID="row" {...props}>
    <Text>Message</Text>
  </SwipeableRow>
);
const size = () => fireEvent(screen.getByTestId('row'), 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 400, height: 60 } } });

describe('SwipeableRow', () => {
  it('opens past half of its actions, runs one and closes', async () => {
    const onDelete = jest.fn();
    const onOpenChange = jest.fn();
    await render(<Row trailingActions={[{ label: 'Delete', variant: 'destructive', onPress: onDelete }]} onOpenChange={onOpenChange} />);
    await size();
    await swipe('row', -60);
    expect(onOpenChange).toHaveBeenLastCalledWith('trailing');
    await fireEvent.press(screen.getByRole('button', { name: 'Delete' }));
    await settled();
    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenLastCalledWith(null);
  });

  it('stays shut when let go before half, and says nothing', async () => {
    const onOpenChange = jest.fn();
    await render(<Row trailingActions={[{ label: 'Delete', onPress: jest.fn() }]} onOpenChange={onOpenChange} />);
    await size();
    await swipe('row', -20);
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('swaps the sides right to left', async () => {
    const onOpenChange = jest.fn();
    await render(
      <PatineProvider dir="rtl">
        <Row trailingActions={[{ label: 'Delete', onPress: jest.fn() }]} onOpenChange={onOpenChange} />
      </PatineProvider>
    );
    await size();
    await swipe('row', 60);
    expect(onOpenChange).toHaveBeenLastCalledWith('trailing');
  });

  it('runs the outermost action on a long swipe, only with fullSwipe', async () => {
    const onArchive = jest.fn();
    const actions = [
      { label: 'Archive', onPress: onArchive },
      { label: 'More', onPress: jest.fn() },
    ];
    const view = await render(<Row trailingActions={actions} />);
    await size();
    await swipe('row', -300);
    expect(onArchive).not.toHaveBeenCalled();
    await view.rerender(<Row fullSwipe trailingActions={actions} />);
    await swipe('row', -300);
    expect(onArchive).toHaveBeenCalledTimes(1);
  });

  it('closes an open row when another opens, and when its content is tapped', async () => {
    const first = jest.fn();
    const second = jest.fn();
    const actions = [{ label: 'Pin', onPress: jest.fn() }];
    await render(
      <>
        <Row testID="a" leadingActions={actions} onOpenChange={first} />
        <Row testID="b" leadingActions={actions} onOpenChange={second} />
      </>
    );
    await swipe('a', 60);
    expect(first).toHaveBeenLastCalledWith('leading');
    await swipe('b', 60);
    expect(first).toHaveBeenLastCalledWith(null);
    expect(second).toHaveBeenLastCalledWith('leading');
    await fireEvent.press(screen.getByTestId('b-close'));
    await settled();
    expect(second).toHaveBeenLastCalledWith(null);
  });

  it('keeps every action within reach of a screen reader, shut', async () => {
    const onPin = jest.fn();
    await render(<Row leadingActions={[{ label: 'Pin', onPress: onPin }]} trailingActions={[{ label: 'Delete', onPress: jest.fn() }]} />);
    expect(screen.getByRole('button', { name: 'Delete' })).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Pin' }));
    expect(onPin).toHaveBeenCalledTimes(1);
  });

  it('shuts when it is disabled while open', async () => {
    const onOpenChange = jest.fn();
    const actions = [{ label: 'Delete', onPress: jest.fn() }];
    const view = await render(<Row trailingActions={actions} onOpenChange={onOpenChange} />);
    await size();
    await swipe('row', -60);
    await view.rerender(<Row disabled trailingActions={actions} onOpenChange={onOpenChange} />);
    await settled();
    expect(onOpenChange).toHaveBeenLastCalledWith(null);
  });

  it('is only its content when disabled', async () => {
    await render(<Row disabled trailingActions={[{ label: 'Delete', onPress: jest.fn() }]} />);
    expect(screen.queryByRole('button', { name: 'Delete' })).toBeNull();
    expect(mockGestures.get('row')?.config.enabled).toBe(false);
  });

  it('has no bars when quiet, and swipes as it did', async () => {
    const onOpenChange = jest.fn();
    const bars = () => screen.getByTestId('row-content', { includeHiddenElements: true }).children.length;
    const actions = [{ label: 'Delete', onPress: jest.fn() }];
    await render(<Row trailingActions={actions} />);
    const before = bars();
    await screen.rerender(<Row quiet trailingActions={actions} onOpenChange={onOpenChange} />);
    // Neither the ground a hand brings up nor the bar.
    expect(bars()).toBe(before - 2);
    await size();
    await swipe('row', -60);
    expect(onOpenChange).toHaveBeenLastCalledWith('trailing');
  });
});
