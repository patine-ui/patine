import { AccessibilityInfo } from 'react-native';

import { act, render, screen } from '@testing-library/react-native';

import { STATUS_HOLD_MS } from '@/actions/button/button.constants';
import { setFeedback } from '@/core/feedback/feedback';
import { NEWS_GAP_MS } from '@/core/feedback/feedback.constants';
import { Completion } from './Completion';

describe('Completion', () => {
  const say = jest.spyOn(AccessibilityInfo, 'announceForAccessibilityWithOptions').mockImplementation(() => {});
  beforeEach(() => {
    say.mockClear();
    jest.useFakeTimers();
  });
  afterEach(() => jest.useRealTimers());

  const wait = (ms: number) => act(async () => jest.advanceTimersByTime(ms));

  it('is unseen while idle, busy while pending, then named by how it ended', async () => {
    await render(<Completion status="idle" />);
    expect(screen.queryByRole('img')).toBeNull();
    await screen.rerender(<Completion status="pending" />);
    expect(screen.getByRole('img', { name: 'Loading…' })).toBeBusy();
    await screen.rerender(<Completion status="error" statusLabels={{ error: 'Card declined' }} />);
    expect(screen.getByRole('img', { name: 'Card declined' })).not.toBeBusy();
    expect(say).toHaveBeenCalledWith('Card declined', { queue: false });
  });

  it('announces the end once and reports it after a moment, to the latest handler', async () => {
    const old = jest.fn();
    const onDone = jest.fn();
    await render(<Completion status="pending" onDone={old} />);
    await screen.rerender(<Completion status="success" onDone={old} />);
    expect(say).toHaveBeenCalledWith('Done', { queue: true });
    await screen.rerender(<Completion status="success" onDone={onDone} />);
    expect(onDone).not.toHaveBeenCalled();
    await wait(STATUS_HOLD_MS);
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(onDone).toHaveBeenCalledWith('success');
    expect(old).not.toHaveBeenCalled();
    expect(say).toHaveBeenCalledTimes(1);
  });

  it('shows one it mounts with, without announcing or reporting it', async () => {
    const onDone = jest.fn();
    await render(<Completion status="success" onDone={onDone} />);
    await wait(STATUS_HOLD_MS);
    expect(screen.getByRole('img', { name: 'Done' })).toBeTruthy();
    expect(say).not.toHaveBeenCalled();
    expect(onDone).not.toHaveBeenCalled();
  });

  it('draws nothing until it is first asked to', async () => {
    await render(<Completion status="idle" testID="mark" />);
    const mark = screen.getByTestId('mark', { includeHiddenElements: true });
    expect(mark.children).toHaveLength(0);
    await screen.rerender(<Completion status="pending" testID="mark" />);
    expect(mark.children).toHaveLength(1);
  });

  describe('its sound and haptic', () => {
    const playSound = jest.fn();
    beforeEach(() => {
      jest.advanceTimersByTime(NEWS_GAP_MS);
      playSound.mockClear();
      setFeedback({ sound: true, playSound });
    });
    afterEach(() => setFeedback({ sound: undefined, playSound: undefined }));
    const played = () => playSound.mock.calls.map(([name]) => name);

    it('come as the ring closes, not as the status changes', async () => {
      await render(<Completion status="pending" />);
      await screen.rerender(<Completion status="success" />);
      await wait(400);
      expect(played()).toEqual([]);
      await wait(20);
      expect(played()).toEqual(['success']);
    });

    it('are only the error’s when a success turns into one before it lands', async () => {
      await render(<Completion status="pending" />);
      await screen.rerender(<Completion status="success" />);
      await wait(200);
      await screen.rerender(<Completion status="error" />);
      await wait(STATUS_HOLD_MS);
      expect(played()).toEqual(['error']);
    });

    it('never come for one it mounts with', async () => {
      await render(<Completion status="success" />);
      await wait(STATUS_HOLD_MS);
      expect(played()).toEqual([]);
    });
  });
});
