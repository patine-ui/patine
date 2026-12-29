import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { getByGestureTestId } from 'react-native-gesture-handler/jest-utils';

import { PhotoCrop } from './PhotoCrop';

const source = { uri: 'photo.jpg', width: 1200, height: 1000 };
const layout = (view: { props: unknown }) =>
  act(async () => void fireEvent(view as never, 'layout', { nativeEvent: { layout: { width: 390, height: 800 } } }));
const press = (name: string) => act(async () => void fireEvent.press(screen.getByRole('button', { name })));

describe('PhotoCrop', () => {
  it('cuts the shape chosen, in the picture’s own pixels', async () => {
    const onUse = jest.fn();
    await render(<PhotoCrop testID="crop" source={source} onUse={onUse} />);
    await layout(screen.getByTestId('crop'));
    await act(async () => void fireEvent.press(screen.getByRole('radio', { name: 'Wide' })));
    await press('Use photo');
    const [cut] = onUse.mock.calls[0];
    expect(cut.shape).toBe('wide');
    expect(cut.turn).toBe(0);
    expect(Math.round(cut.crop.width / cut.crop.height)).toBe(3);
  });

  it('has no switch for one shape, and turns by the ruler', async () => {
    const onUse = jest.fn();
    await render(<PhotoCrop testID="crop" source={source} shapes={['square']} onUse={onUse} />);
    await layout(screen.getByTestId('crop'));
    expect(screen.queryByRole('radio')).toBeNull();
    const ruler = screen.getByTestId('crop-straighten');
    await act(async () => void fireEvent(ruler, 'accessibilityAction', { nativeEvent: { actionName: 'increment' } }));
    await press('Use photo');
    expect(onUse.mock.calls[0][0].turn).toBe(1);
  });

  it('warns of a cut too small for its place', async () => {
    await render(
      <PhotoCrop testID="crop" source={source} shapes={['square']} minSize={{ square: { width: 4000, height: 4000 } }} onUse={jest.fn()} />
    );
    await layout(screen.getByTestId('crop'));
    expect(screen.getByText('Too small')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Use it' })).toBeTruthy();
  });

  it('offers another picture when this one is too small', async () => {
    const onAnother = jest.fn();
    const need = { square: { width: 4000, height: 4000 } };
    await render(<PhotoCrop testID="crop" source={source} shapes={['square']} minSize={need} onAnother={onAnother} onUse={jest.fn()} />);
    await layout(screen.getByTestId('crop'));
    await press('Another');
    expect(onAnother).toHaveBeenCalled();
  });

  it('has the fingers from their first move, so the page under a pinch stays still', async () => {
    await render(<PhotoCrop testID="crop" source={source} onUse={jest.fn()} />);
    await layout(screen.getByTestId('crop'));
    expect(getByGestureTestId('crop').config).toMatchObject({ minDist: 0 });
  });

  it('goes with a quick finger from where it came down', async () => {
    const cutAfter = async (began: number) => {
      const onUse = jest.fn();
      const { unmount } = await render(<PhotoCrop testID="crop" source={source} shapes={['square']} onUse={onUse} />);
      await layout(screen.getByTestId('crop'));
      const hand = getByGestureTestId('crop') as unknown as {
        handlers: Record<'onBegin' | 'onStart' | 'onChange' | 'onEnd', (e: object) => void>;
      };
      const at = (x: number, translationX: number, changeX = 0) => ({
        absoluteX: x,
        absoluteY: 0,
        translationX,
        translationY: 0,
        changeX,
        changeY: 0,
        numberOfPointers: 1,
      });
      await act(() => {
        hand.handlers.onBegin(at(100, 0));
        hand.handlers.onStart(at(100 - began, 0));
        hand.handlers.onChange(at(80, began - 20, began - 20));
        hand.handlers.onEnd(at(80, began - 20));
      });
      await press('Use photo');
      await unmount();
      return Math.round(onUse.mock.calls[0][0].crop.x);
    };
    const slow = await cutAfter(0);
    expect(slow).toBeGreaterThan(100);
    expect(await cutAfter(20)).toBe(slow);
  });

  it('zooms a step a press, and has nowhere to go back to at the start', async () => {
    const onUse = jest.fn();
    await render(<PhotoCrop testID="crop" source={source} shapes={['square']} onUse={onUse} />);
    await layout(screen.getByTestId('crop'));
    expect(screen.getByRole('button', { name: 'Zoom out' })).toBeDisabled();
    await press('Zoom in');
    await press('Use photo');
    expect(onUse.mock.calls[0][0].crop.width).toBeLessThan(1000);
  });

  it('says when a picture whose size is given does not open', async () => {
    const onCancel = jest.fn();
    const { container } = await render(<PhotoCrop testID="crop" source={source} onCancel={onCancel} onUse={jest.fn()} />);
    await layout(screen.getByTestId('crop'));
    const [picture] = container.queryAll((node) => node.type === 'Image' && Boolean(node.props.onError));
    await act(async () => void fireEvent(picture as never, 'error'));
    expect(screen.getByRole('alert')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Use photo' })).toBeNull();
    await press('Cancel');
    expect(onCancel).toHaveBeenCalled();
  });
});
