import { act, fireEvent, render, screen } from '@testing-library/react-native';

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
});
