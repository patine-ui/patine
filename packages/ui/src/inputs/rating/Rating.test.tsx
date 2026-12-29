import type React from 'react';
import { StyleSheet, Text } from 'react-native';

import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Gesture, PointerType } from 'react-native-gesture-handler';

import { Rating } from './Rating';

type Handlers = Record<'onBegin' | 'onStart' | 'onUpdate' | 'onFinalize', (e: object, success?: boolean) => void>;
const key = (k: string) => ({
  nativeEvent: { key: k },
  preventDefault: jest.fn(),
  stopPropagation: jest.fn(),
});
/** How wide the filled star over star `index` is, in px; 0 when it's empty. */
const fillOf = (index: number) => {
  const fill = screen.getByTestId(`rating-star-${index}`).props.children[1];
  return fill ? StyleSheet.flatten(fill.props.style).width : 0;
};

/** Renders the row laid out as five 32 px stars 4 px apart: each star starts every 36 px. */
const renderRating = async (ui: React.ReactElement, width = 176) => {
  const spy = jest.spyOn(Gesture, 'Pan');
  await render(ui);
  await fireEvent(screen.getByTestId('rating'), 'layout', { nativeEvent: { layout: { x: 0, y: 0, width, height: 44 } } });
  /** A finger at `x` that came down `gone` points to the left of it and `off` above. */
  return (name: keyof Handlers, x: number, gone = 0, { off = 0, success = name !== 'onFinalize' || gone !== 0 } = {}) =>
    act(() => {
      const { handlers } = (spy.mock.results.slice(-1)[0] as { value: { handlers: Handlers } }).value;
      const e = {
        x,
        y: 22 + off,
        absoluteX: x,
        absoluteY: 22 + off,
        translationX: gone,
        translationY: off,
        pointerType: PointerType.TOUCH,
      };
      handlers[name](e, success);
    });
};

describe('Rating', () => {
  afterEach(() => jest.restoreAllMocks());

  it('rates the star tapped', async () => {
    const onValueChange = jest.fn();
    const send = await renderRating(<Rating onValueChange={onValueChange} testID="rating" />);
    await send('onBegin', 80);
    await send('onFinalize', 80);
    expect(onValueChange).toHaveBeenCalledWith(3);
  });

  it('is no rating when the page scrolls from the stars', async () => {
    const onValueChange = jest.fn();
    const send = await renderRating(<Rating onValueChange={onValueChange} testID="rating" />);
    await send('onBegin', 80);
    expect(fillOf(2)).toBe(32);
    await send('onFinalize', 80, 0, { off: 12, success: false });
    expect(onValueChange).not.toHaveBeenCalled();
    expect(fillOf(0)).toBe(0);
  });

  it('ignores a tap in the empty row after the stars', async () => {
    const onValueChange = jest.fn();
    const send = await renderRating(<Rating onValueChange={onValueChange} testID="rating" />, 300);
    await send('onBegin', 250);
    await send('onFinalize', 250);
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('previews a drag and commits once on release, in half steps', async () => {
    const onValueChange = jest.fn();
    const send = await renderRating(<Rating step={0.5} onValueChange={onValueChange} testID="rating" />);
    await send('onBegin', 10);
    await send('onStart', 15);
    await send('onUpdate', 115, 100);
    expect(onValueChange).not.toHaveBeenCalled();
    expect(fillOf(3)).toBe(16);
    await send('onFinalize', 115, 100);
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenCalledWith(3.5);
  });

  it('steps with keys and screen-reader actions', async () => {
    const onValueChange = jest.fn();
    await render(<Rating defaultValue={3} onValueChange={onValueChange} testID="rating" />);
    const row = screen.getByRole('slider', { name: 'Rating' });
    expect(row.props).toMatchObject({ 'aria-valuenow': 3, 'aria-valuemin': 0, 'aria-valuemax': 5, 'aria-valuetext': '3 of 5' });
    await fireEvent(row, 'keyDown', key('ArrowRight'));
    expect(onValueChange).toHaveBeenLastCalledWith(4);
    expect(row.props).toMatchObject({ 'aria-valuenow': 4, 'aria-valuetext': '4 of 5' });
    await fireEvent(row, 'accessibilityAction', { nativeEvent: { actionName: 'decrement' } });
    expect(onValueChange).toHaveBeenLastCalledWith(3);
    await fireEvent(row, 'keyDown', key('Home'));
    expect(onValueChange).toHaveBeenLastCalledWith(0);
  });

  it('shows any fraction read-only and takes no touches', async () => {
    await render(<Rating value={4.25} readOnly testID="rating" />);
    expect(fillOf(4)).toBe(8);
    expect(screen.getByTestId('rating').props.onResponderGrant).toBeUndefined();
    expect(screen.getByLabelText('Rating').props['aria-valuetext']).toEqual('4.25 of 5');
  });

  it('draws a custom icon empty and filled', async () => {
    await render(<Rating defaultValue={1} max={2} renderIcon={({ filled }) => <Text>{filled ? '♥' : '♡'}</Text>} />);
    expect(screen.getAllByText('♥')).toHaveLength(1);
    expect(screen.getAllByText('♡')).toHaveLength(2);
  });

  it('follows a controlled value without reporting it back', async () => {
    const onValueChange = jest.fn();
    const { rerender } = await render(<Rating value={1} onValueChange={onValueChange} testID="rating" />);
    await rerender(<Rating value={4} onValueChange={onValueChange} testID="rating" />);
    expect(screen.getByRole('slider').props['aria-valuetext']).toEqual('4 of 5');
    expect(onValueChange).not.toHaveBeenCalled();
  });
});
