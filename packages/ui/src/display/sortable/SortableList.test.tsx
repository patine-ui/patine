import type { ReactNode } from 'react';
import { useState } from 'react';
import { Text } from 'react-native';

import { act, fireEvent, render, screen } from '@testing-library/react-native';

import * as a11y from '@/core/a11y/a11y.utils';
import * as feedback from '@/core/feedback/feedback';
import { SortableHandle } from './components/SortableHandle';
import { SortableList } from './SortableList';
import type { SortableListProps } from './sortable.types';

interface Move {
  x: number;
  y: number;
  absoluteX: number;
  absoluteY: number;
  translationX: number;
  translationY: number;
  pointerType: number;
}
type Handlers = Record<'onBegin' | 'onStart' | 'onUpdate' | 'onFinalize', (e: Move, success?: boolean) => void>;
interface Taken {
  handlers?: Handlers;
  gestures?: { handlers: Handlers }[];
}

// The rows' gestures as they are now, in the order the rows are drawn: each row's own, then its grip's.
const mockGestures: Taken[] = [];
jest.mock('@/core/animation/drag', () => {
  const { View } = jest.requireActual('react-native');
  return {
    DragRoot: View,
    DragArea: ({ gesture, children }: { gesture: Taken; children: ReactNode }) => {
      mockGestures.push(gesture);
      return children;
    },
  };
});

const ITEMS = ['Milk', 'Eggs', 'Bread'];
const TOUCH = 0;

const List = ({ onReorder, ...props }: Partial<SortableListProps<string>>) => {
  const [items, setItems] = useState(ITEMS);
  mockGestures.length = 0;
  return (
    <SortableList
      data={items}
      keyExtractor={(item) => item}
      getItemLabel={(item) => item}
      renderItem={({ item, isActive }) => (
        <>
          <Text>{isActive ? `${item} up` : item}</Text>
          <SortableHandle testID={`handle-${item}`} />
        </>
      )}
      {...props}
      onReorder={(next, move) => {
        onReorder?.(next, move);
        setItems(next);
      }}
    />
  );
};

const setup = async (props: Partial<SortableListProps<string>> = {}) => {
  const onReorder = jest.fn();
  await render(<List {...props} onReorder={onReorder} />);
  const measure = async () => {
    for (const item of ITEMS)
      await fireEvent(screen.getByLabelText(item), 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 300, height: 50 } } });
  };
  await measure();
  const row = (item: string) => screen.getByLabelText(item);
  const grips = () => mockGestures.filter((gesture) => gesture.handlers).map((gesture) => gesture.handlers as Handlers);
  const wholes = () => mockGestures.filter((gesture) => gesture.gestures).map((gesture) => gesture.gestures?.[0]?.handlers as Handlers);
  const send = (to: Handlers, name: keyof Handlers, translationY = 0, success = true) =>
    act(async () => {
      const at = { x: 10, y: 10, absoluteX: 10, absoluteY: 10, translationX: 0, translationY, pointerType: TOUCH };
      to[name](at, success);
      // A landing is a moment later, never during the call.
      await new Promise<void>((done) => setTimeout(done, 5));
    });
  const drag = async (on: Handlers, by: number, success = true) => {
    await send(on, 'onBegin');
    await send(on, 'onStart');
    await send(on, 'onUpdate', by);
    await send(on, 'onFinalize', by, success);
  };
  return {
    onReorder,
    row,
    wholes,
    grips,
    send,
    drag,
  };
};

describe('SortableList', () => {
  afterEach(() => jest.restoreAllMocks());

  it('moves rows with the screen-reader actions, offering only the moves that exist', async () => {
    const { onReorder, row } = await setup();
    expect(row('Milk').props.accessibilityActions.map((a: { name: string }) => a.name)).toEqual(['moveDown']);
    await fireEvent(row('Milk'), 'accessibilityAction', { nativeEvent: { actionName: 'moveDown' } });
    expect(onReorder).toHaveBeenCalledWith(['Eggs', 'Milk', 'Bread'], { from: 0, to: 1 });
  });

  it('carries a held row past its neighbours, and says the new order once it has landed', async () => {
    const say = jest.spyOn(a11y, 'announce');
    const give = jest.spyOn(feedback.appFeedback, 'giveFeedback');
    const onDragStart = jest.fn();
    const { onReorder, wholes, send } = await setup({ onDragStart });
    const milk = wholes()[0] as Handlers;
    await send(milk, 'onBegin');
    expect(screen.queryByText('Milk up')).toBeNull();
    await send(milk, 'onStart');
    expect(screen.getByText('Milk up')).toBeTruthy();
    expect(onDragStart).toHaveBeenCalledWith(0);
    await send(milk, 'onUpdate', 110);
    expect(onReorder).not.toHaveBeenCalled();
    await send(milk, 'onFinalize', 110);
    expect(onReorder).toHaveBeenCalledWith(['Eggs', 'Bread', 'Milk'], { from: 0, to: 2 });
    expect(say).toHaveBeenCalledWith('Moved to position 3 of 3');
    expect(give.mock.calls.map(([event]) => event)).toEqual(['lift', 'drop']);
    expect(screen.queryByText('Milk up')).toBeNull();
  });

  it('stays in order when a row is let go where it was', async () => {
    const { onReorder, grips, drag } = await setup({ activation: 'handle' });
    await drag(grips()[1] as Handlers, 0);
    expect(onReorder).not.toHaveBeenCalled();
  });

  it('goes back, with no new order, when the touch is taken away', async () => {
    const give = jest.spyOn(feedback.appFeedback, 'giveFeedback');
    const { onReorder, wholes, drag } = await setup();
    await drag(wholes()[0] as Handlers, 110, false);
    expect(onReorder).not.toHaveBeenCalled();
    expect(give.mock.lastCall?.[0]).toBe('stay');
    expect(screen.queryByText('Milk up')).toBeNull();
  });

  it('can be carried again, by its grip, after a landing', async () => {
    const { onReorder, wholes, grips, drag } = await setup();
    await drag(wholes()[0] as Handlers, 110);
    await drag(grips()[0] as Handlers, 60);
    expect(onReorder).toHaveBeenLastCalledWith(['Bread', 'Eggs', 'Milk'], { from: 0, to: 1 });
  });

  it('keeps a row that can’t be dragged in reach of the others, with no grip or actions of its own', async () => {
    const { onReorder, row, wholes, drag } = await setup({ canDrag: (item) => item !== 'Bread' });
    expect(screen.queryByTestId('handle-Bread', { includeHiddenElements: true })).toBeNull();
    expect(screen.getByTestId('handle-Milk', { includeHiddenElements: true })).toBeTruthy();
    expect(row('Bread').props.accessibilityActions).toBeUndefined();
    await drag(wholes()[1] as Handlers, 60);
    expect(onReorder).toHaveBeenCalledWith(['Milk', 'Bread', 'Eggs'], { from: 1, to: 2 });
  });
});
