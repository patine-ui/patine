import { Keyboard, Text } from 'react-native';

import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { MessageBubble } from './Chat';
import { ChatStatus } from './ChatStatus';
import { ChatThread } from './ChatThread';

const scrolled = (y: number, height = 1000) => ({
  nativeEvent: { contentOffset: { y }, contentSize: { height }, layoutMeasurement: { height: 400 } },
});

describe('ChatThread', () => {
  it('goes to its end as it grows, and lets go when the user scrolls up', async () => {
    const onScroll = jest.fn();
    const ref: { current: { scrollToEnd: (options?: { animated?: boolean }) => void } | null } = { current: null };
    await render(
      <ChatThread testID="thread" ref={ref as never} onScroll={onScroll}>
        <Text>Hi</Text>
      </ChatThread>
    );
    const thread = screen.getByTestId('thread');
    if (!ref.current) throw new Error('no ref');
    const toEnd = jest.spyOn(ref.current, 'scrollToEnd').mockImplementation(() => {});
    await fireEvent(thread, 'contentSizeChange', 300, 1000);
    expect(toEnd).toHaveBeenLastCalledWith({ animated: false });
    await fireEvent.scroll(thread, scrolled(600));
    await fireEvent(thread, 'contentSizeChange', 300, 1018);
    expect(toEnd).toHaveBeenCalledTimes(2);
    await fireEvent.scroll(thread, scrolled(300, 1018));
    await fireEvent(thread, 'contentSizeChange', 300, 1100);
    expect(toEnd).toHaveBeenCalledTimes(2);
    expect(onScroll).toHaveBeenCalledTimes(2);
  });

  it('goes to its end once the keyboard is up, unless the user has scrolled up', async () => {
    const listen = jest.spyOn(Keyboard, 'addListener');
    const ref: { current: { scrollToEnd: (options?: { animated?: boolean }) => void } | null } = { current: null };
    await render(
      <ChatThread testID="thread" ref={ref as never}>
        <Text>Hi</Text>
      </ChatThread>
    );
    if (!ref.current) throw new Error('no ref');
    const toEnd = jest.spyOn(ref.current, 'scrollToEnd').mockImplementation(() => {});
    const shown = listen.mock.calls.find(([name]) => name === 'keyboardDidShow')?.[1] as unknown as () => void;
    listen.mockRestore();
    toEnd.mockClear();
    await act(async () => shown());
    expect(toEnd).toHaveBeenCalledTimes(1);
    await fireEvent.scroll(screen.getByTestId('thread'), scrolled(600));
    await fireEvent.scroll(screen.getByTestId('thread'), scrolled(300));
    await act(async () => shown());
    expect(toEnd).toHaveBeenCalledTimes(1);
  });
});

describe('ChatStatus', () => {
  it('says what happened, politely', async () => {
    await render(<ChatStatus testID="status" title="Connected" description="5 tools" />);
    expect(screen.getByTestId('status')).toHaveProp('aria-live', 'polite');
    expect(screen.getByText('5 tools')).toBeTruthy();
  });
});

describe('a plain message', () => {
  it('has no bubble, and is busy while its words come', async () => {
    await render(
      <MessageBubble testID="answer" variant="plain" streaming>
        Let me see
      </MessageBubble>
    );
    expect(screen.getByTestId('answer')).toHaveProp('aria-busy', true);
    expect(screen.getByText('Let me see').parent).not.toHaveStyle({ backgroundColor: '#F1F1EF' });
  });
});
