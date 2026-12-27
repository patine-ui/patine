import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { PatineProvider } from '@/core/theme/ThemeProvider';
import { ReadMore } from './ReadMore';

type TestInstance = ReturnType<typeof screen.getByText>;

const STORY = 'A long story';
const HIDDEN = { includeHiddenElements: true };

/** The cut text and the whole one, in that order. */
const copies = () => screen.getAllByText(STORY, HIDDEN);

const layout = async (cut: number, all: number) => {
  const [short, full] = copies() as [TestInstance, TestInstance];
  await fireEvent(short, 'layout', { nativeEvent: { layout: { height: cut } } });
  await fireEvent(full, 'layout', { nativeEvent: { layout: { height: all } } });
};

describe('ReadMore', () => {
  it('shows its first lines, and all of it after a press', async () => {
    const onOpenChange = jest.fn();
    await render(
      <ReadMore lines={2} size="sm" onOpenChange={onOpenChange}>
        {STORY}
      </ReadMore>
    );
    await layout(40, 200);
    expect(copies().map((copy) => copy.props.numberOfLines)).toEqual([2, undefined]);
    expect(screen.getAllByText(STORY)).toHaveLength(1);
    expect(screen.getByText(STORY).props.numberOfLines).toBe(2);
    await fireEvent.press(screen.getByRole('button', { name: 'Show more', expanded: false }));
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole('button', { name: 'Show less', expanded: true })).toBeTruthy();
    expect(screen.getAllByText(STORY)).toHaveLength(1);
    expect(screen.getByText(STORY).props.numberOfLines).toBeUndefined();
  });

  it('keeps the whole text until it is shut, then cuts it again', async () => {
    jest.useFakeTimers();
    await render(<ReadMore defaultOpen>{STORY}</ReadMore>);
    await layout(60, 200);
    await fireEvent.press(screen.getByRole('button', { name: 'Show less' }));
    expect(screen.getByText(STORY).props.numberOfLines).toBeUndefined();
    await act(() => jest.advanceTimersByTime(3000));
    expect(screen.getByText(STORY).props.numberOfLines).toBe(3);
    jest.useRealTimers();
  });

  it('has no button when the text fits, and one again when it no longer does', async () => {
    await render(<ReadMore>{STORY}</ReadMore>);
    await layout(40, 40);
    expect(screen.queryByRole('button')).toBeNull();
    await layout(60, 80);
    expect(screen.getByRole('button')).toBeTruthy();
  });

  it('is opened by the app without calling back, and says its own or the translated words', async () => {
    const onOpenChange = jest.fn();
    await render(
      <PatineProvider labels={{ showMore: 'Mehr', showLess: 'Weniger' }}>
        <ReadMore open={false} onOpenChange={onOpenChange}>
          {STORY}
        </ReadMore>
      </PatineProvider>
    );
    expect(screen.getByRole('button', { name: 'Mehr' })).toBeTruthy();
    await screen.rerender(
      <PatineProvider labels={{ showMore: 'Mehr', showLess: 'Weniger' }}>
        <ReadMore open onOpenChange={onOpenChange} lessLabel="Fold">
          {STORY}
        </ReadMore>
      </PatineProvider>
    );
    expect(screen.getByRole('button', { name: 'Fold' })).toBeTruthy();
    expect(onOpenChange).not.toHaveBeenCalled();
  });
});
