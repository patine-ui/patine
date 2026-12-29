import { Dimensions, Platform, ScrollView, StyleSheet, View } from 'react-native';

import { fireEvent, render, screen } from '@testing-library/react-native';

import { PatineProvider } from '@/core/theme/ThemeProvider';
import { Carousel } from './Carousel';
import { PageIndicator } from './components/PageIndicator';
import { Pager } from './Pager';

const slides = ['a', 'b', 'c'].map((id) => <View key={id} testID={`slide-${id}`} />);
const layout = (width: number) => ({ nativeEvent: { layout: { width, height: 200, x: 0, y: 0 } } });
const scrollEnd = (x: number) => ({ nativeEvent: { contentOffset: { x, y: 0 } } });

describe('Carousel', () => {
  it('reports the slide a swipe settles on, and only then', async () => {
    const onValueChange = jest.fn();
    await render(
      <Pager testID="pager" onValueChange={onValueChange}>
        {slides}
      </Pager>
    );
    const scroll = screen.getByTestId('pager-scroll');
    await fireEvent(scroll, 'layout', layout(300));
    await fireEvent(scroll, 'momentumScrollEnd', scrollEnd(300));
    expect(onValueChange).toHaveBeenCalledWith(1);
    await fireEvent(scroll, 'momentumScrollEnd', scrollEnd(310));
    expect(onValueChange).toHaveBeenCalledTimes(1);
  });

  it('lays slides out at the screen’s width until measured: iOS keeps a photo at its first size', async () => {
    await render(<Pager testID="pager">{slides}</Pager>);
    const widthOf = () => StyleSheet.flatten(screen.getByTestId('slide-a').parent?.props.style).width;
    expect(widthOf()).toBe(Dimensions.get('window').width);
    await fireEvent(screen.getByTestId('pager-scroll'), 'layout', layout(300));
    expect(widthOf()).toBe(300);
  });

  it('counts from the right end in a right-to-left provider, where iOS and Android count from the left', async () => {
    const scrollTo = jest.spyOn(ScrollView.prototype, 'scrollTo').mockImplementation(() => {});
    const onValueChange = jest.fn();
    await render(
      <PatineProvider dir="rtl">
        <Pager testID="pager" onValueChange={onValueChange}>
          {slides}
        </Pager>
      </PatineProvider>
    );
    const scroll = screen.getByTestId('pager-scroll');
    await fireEvent(scroll, 'layout', layout(300));
    await fireEvent(scroll, 'contentSizeChange', 900, 200);
    expect(scrollTo).toHaveBeenLastCalledWith({ x: 600, animated: false });
    await fireEvent(scroll, 'momentumScrollEnd', scrollEnd(300));
    expect(onValueChange).toHaveBeenLastCalledWith(1);
    await fireEvent(scroll, 'momentumScrollEnd', scrollEnd(0));
    expect(onValueChange).toHaveBeenLastCalledWith(2);
    scrollTo.mockRestore();
  });

  it('keeps the slide, silently, when the direction switches, and scrolls nowhere before it is measured', async () => {
    const scrollTo = jest.spyOn(ScrollView.prototype, 'scrollTo').mockImplementation(() => {});
    scrollTo.mockClear();
    const onValueChange = jest.fn();
    const pager = (dir: 'ltr' | 'rtl') => (
      <PatineProvider dir={dir}>
        <Pager testID="pager" defaultValue={2} onValueChange={onValueChange}>
          {slides}
        </Pager>
      </PatineProvider>
    );
    await render(pager('ltr'));
    expect(scrollTo).not.toHaveBeenCalled();
    await fireEvent(screen.getByTestId('pager-scroll'), 'layout', layout(300));
    expect(scrollTo).toHaveBeenLastCalledWith({ x: 600, animated: false });
    await screen.rerender(pager('rtl'));
    expect(scrollTo).toHaveBeenLastCalledWith({ x: 0, animated: false });
    await screen.rerender(pager('ltr'));
    expect(scrollTo).toHaveBeenLastCalledWith({ x: 600, animated: false });
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('does not call onValueChange when the app changes value', async () => {
    const onValueChange = jest.fn();
    const { rerender } = await render(
      <Carousel testID="c" value={0} onValueChange={onValueChange}>
        {slides}
      </Carousel>
    );
    await fireEvent(screen.getByTestId('c-scroll'), 'layout', layout(300));
    await rerender(
      <Carousel testID="c" value={2} onValueChange={onValueChange}>
        {slides}
      </Carousel>
    );
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('steps with the arrows and the dots, and holds at the ends without loop', async () => {
    const onValueChange = jest.fn();
    await render(
      <Carousel testID="c" showArrows onValueChange={onValueChange}>
        {slides}
      </Carousel>
    );
    await fireEvent(screen.getByTestId('c-scroll'), 'layout', layout(300));
    expect(screen.getByRole('button', { name: 'Previous slide' })).toBeDisabled();
    await fireEvent.press(screen.getByRole('button', { name: 'Next slide' }));
    expect(onValueChange).toHaveBeenLastCalledWith(1);
    await fireEvent.press(screen.getByTestId('c-indicator-2'));
    expect(onValueChange).toHaveBeenLastCalledWith(2);
    expect(screen.getByRole('button', { name: 'Next slide' })).toBeDisabled();
  });

  it('wraps in a loop and hides the extra copies from screen readers', async () => {
    const onValueChange = jest.fn();
    await render(
      <Carousel testID="c" loop showArrows onValueChange={onValueChange}>
        {slides}
      </Carousel>
    );
    expect(screen.getAllByTestId('slide-a', { includeHiddenElements: true })).toHaveLength(3);
    expect(screen.getAllByTestId('slide-a')).toHaveLength(1);
    await fireEvent(screen.getByTestId('c-scroll'), 'layout', layout(300));
    await fireEvent.press(screen.getByRole('button', { name: 'Previous slide' }));
    expect(onValueChange).toHaveBeenLastCalledWith(2);
  });

  it('gives screen readers an adjustable page control on phones', async () => {
    expect(Platform.OS).not.toBe('web');
    const onValueChange = jest.fn();
    await render(<PageIndicator count={4} value={1} onValueChange={onValueChange} />);
    const dots = screen.getByRole('slider');
    expect(dots.props['aria-valuetext']).toEqual('Slide 2 of 4');
    await fireEvent(dots, 'accessibilityAction', { nativeEvent: { actionName: 'increment' } });
    expect(onValueChange).toHaveBeenCalledWith(2);
  });
});
