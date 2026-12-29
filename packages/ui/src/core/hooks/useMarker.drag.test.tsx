import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Gesture, PointerType } from 'react-native-gesture-handler';

import { setFeedback } from '@/core/feedback/feedback';
import { SegmentedControl } from '@/inputs/segmented/SegmentedControl';
import { BottomTabBar } from '@/navigation/tabbar/BottomTabBar';
import { Tabs } from '@/navigation/tabs/Tabs';
import { TabsList } from '@/navigation/tabs/TabsList';
import { TabsTrigger } from '@/navigation/tabs/TabsTrigger';

type Handlers = Record<'onBegin' | 'onStart' | 'onUpdate' | 'onFinalize', (e: object) => void>;

const WIDTH = 100;
const NAMES = ['Day', 'Week', 'Month'];
const heard: string[] = [];

beforeEach(() => {
  heard.length = 0;
  setFeedback({ playSound: (name) => heard.push(name) });
});
afterEach(() => {
  setFeedback({ playSound: undefined });
  jest.restoreAllMocks();
});

/** Lays the row out, three items of 100, and drags from `from` by `by`. */
const drag = async (ui: React.ReactElement, layout: () => Promise<void>, from: number, by: number) => {
  const pan = jest.spyOn(Gesture, 'Pan');
  await render(ui);
  await layout();
  const send = (name: keyof Handlers, x: number, translationX: number) =>
    act(() => {
      const { handlers } = (pan.mock.results.slice(-1)[0] as { value: { handlers: Handlers } }).value;
      handlers[name]({ x, y: 5, absoluteX: translationX, absoluteY: 0, translationX, translationY: 0, pointerType: PointerType.TOUCH });
    });
  await send('onBegin', from, 0);
  await send('onStart', from, 0);
  const clock = jest.spyOn(Date, 'now');
  const now = Date.now();
  for (let step = 1; step <= 10; step++) {
    clock.mockReturnValue(now + step * 50);
    await send('onUpdate', from, (by * step) / 10);
  }
  // Held still before letting go, so there's no flick.
  clock.mockReturnValue(now + 2000);
  await send('onFinalize', from, by);
};

const box = (index: number) => ({ nativeEvent: { layout: { x: index * WIDTH, y: 0, width: WIDTH, height: 34 } } });

const segments = (disabled?: string) =>
  NAMES.map((label) => ({
    label,
    value: label,
    disabled: label === disabled,
  }));
const layoutSegments = async () => {
  for (const [index] of NAMES.entries()) await fireEvent(screen.getByTestId(`row-item-${index}`), 'layout', box(index));
};

describe('sliding the marker by hand', () => {
  it('ticks past each item and picks the one it is let go on, once', async () => {
    const onValueChange = jest.fn();
    const row = <SegmentedControl items={segments()} defaultValue="Day" onValueChange={onValueChange} testID="row" />;
    await drag(row, layoutSegments, 50, 190);
    expect(onValueChange.mock.calls.map(([value]) => value)).toEqual(['Month']);
    expect(heard).toEqual(['lift', 'tick', 'tick', 'select']);
  });

  it('passes a disabled item and lands on the nearest open one', async () => {
    const onValueChange = jest.fn();
    const row = <SegmentedControl items={segments('Month')} defaultValue="Day" onValueChange={onValueChange} testID="row" />;
    await drag(row, layoutSegments, 50, 190);
    expect(onValueChange.mock.calls.map(([value]) => value)).toEqual(['Week']);
  });

  it('leaves a drag that begins on another item alone', async () => {
    const onValueChange = jest.fn();
    await drag(
      <SegmentedControl items={segments()} defaultValue="Day" onValueChange={onValueChange} testID="row" />,
      layoutSegments,
      150,
      100
    );
    expect(onValueChange).not.toHaveBeenCalled();
    expect(heard).toEqual([]);
  });

  it('works on tabs whose row fits', async () => {
    const onValueChange = jest.fn();
    const layoutTabs = async () => {
      await fireEvent(screen.getByTestId('list'), 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 300, height: 40 } } });
      await fireEvent(screen.getByTestId('list'), 'contentSizeChange', 300, 40);
      for (const [index, name] of NAMES.entries()) await fireEvent(screen.getByRole('tab', { name }), 'layout', box(index));
    };
    const tabs = (
      <Tabs defaultValue="Day" onValueChange={onValueChange}>
        <TabsList testID="list">
          {NAMES.map((name) => (
            <TabsTrigger key={name} value={name}>
              {name}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
    );
    await drag(tabs, layoutTabs, 50, 100);
    expect(onValueChange.mock.calls).toEqual([['Week']]);
  });

  it('lights the segment the thumb is over before it is let go', async () => {
    const icon = jest.fn(() => null);
    const items = segments().map((item) => (item.value === 'Week' ? { ...item, icon } : item));
    const seen: boolean[] = [];
    icon.mockImplementation(((state: { selected: boolean }) => {
      seen.push(state.selected);
      return null;
    }) as never);
    // It passes Week on its way to Month, which is the one picked.
    await drag(<SegmentedControl items={items} defaultValue="Day" testID="row" />, layoutSegments, 50, 190);
    expect(seen).toContain(true);
    expect(seen.slice(-1)).toEqual([false]);
  });

  it('never lands on a tab that has gone from a tab bar', async () => {
    const onValueChange = jest.fn();
    const items = NAMES.map((name) => ({
      value: name,
      label: name,
    }));
    const bar = (count: number) => <BottomTabBar items={items.slice(0, count)} defaultValue="Day" onValueChange={onValueChange} />;
    const layoutThenRemove = async () => {
      for (const [index, name] of NAMES.entries()) await fireEvent(screen.getByRole('tab', { name }), 'layout', box(index));
      await screen.rerender(bar(2));
    };
    await drag(bar(3), layoutThenRemove, 50, 190);
    expect(onValueChange.mock.calls).toEqual([['Week']]);
  });
});
