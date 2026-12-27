import { act, render, screen } from '@testing-library/react-native';

import { setFeedback } from '@/core/feedback/feedback';
import { Text } from '@/core/primitives/Text';
import { Progress } from './Progress';
import { ProgressCircle } from './ProgressCircle';

describe('Progress', () => {
  it('reports its percentage to screen readers', async () => {
    await render(<Progress value={3} max={4} aria-label="Upload" />);
    const bar = screen.getByRole('progressbar', { name: 'Upload' });
    expect(bar.props['aria-valuenow']).toBe(75);
    expect(bar.props).toMatchObject({ 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': 75 });
  });

  it('is busy with no value while indeterminate', async () => {
    await render(<Progress aria-label="Syncing" />);
    const bar = screen.getByRole('progressbar', { name: 'Syncing' });
    expect(bar.props['aria-busy']).toBe(true);
    expect(bar.props['aria-valuenow']).toBeUndefined();
  });
});

describe('Progress with text', () => {
  it('draws its label and value, and reads them as one', async () => {
    await render(<Progress label="Uploading photos" value={3} max={5} showValue formatValue={(value, max) => `${value} of ${max}`} />);
    expect(screen.getByText('3 of 5')).toBeTruthy();
    const bar = screen.getByRole('progressbar', { name: 'Uploading photos' });
    expect(bar.props['aria-valuenow']).toBe(60);
    expect(bar.props['aria-valuetext']).toBe('3 of 5');
  });

  it('shows the percentage by default, and nothing while unknown', async () => {
    const { rerender } = await render(<Progress value={42} showValue />);
    expect(screen.getByText('42%')).toBeTruthy();
    await rerender(<Progress showValue />);
    expect(screen.queryByText(/%/)).toBeNull();
  });
});

describe('showCompletion', () => {
  it('draws the check only once it is full, in the place of the value', async () => {
    await render(<Progress value={90} label="Uploading" showValue showCompletion />);
    expect(screen.queryByRole('img')).toBeNull();
    await screen.rerender(<Progress value={100} label="Uploading" showValue showCompletion />);
    expect(await screen.findByRole('img', { name: 'Done' })).toBeTruthy();
    await screen.rerender(<ProgressCircle value={100} showValue showCompletion />);
    expect(await screen.findByRole('img', { name: 'Done' })).toBeTruthy();
  });

  it('leaves a full gauge a gauge', async () => {
    await render(<ProgressCircle value={100} showValue />);
    expect(screen.getByText('100%')).toBeTruthy();
    expect(screen.queryByRole('img')).toBeNull();
  });
});

describe('status', () => {
  const playSound = jest.fn();
  const played = () => playSound.mock.calls.map(([name]) => name);
  const wait = (ms: number) => act(async () => jest.advanceTimersByTime(ms));
  // One clock for them all: the same sound twice in a moment is played once, and a new clock would start before the last sound.
  beforeAll(() => jest.useFakeTimers());
  afterAll(() => jest.useRealTimers());
  beforeEach(() => {
    jest.advanceTimersByTime(1000);
    playSound.mockClear();
    setFeedback({ sound: true, playSound });
  });
  afterEach(() => {
    setFeedback({ sound: undefined, playSound: undefined });
  });

  it.each([
    ['bar', Progress],
    ['ring', ProgressCircle],
  ])('ends a %s in a check whatever the value, or in a cross where it stood', async (_, Shape) => {
    await render(<Shape value={61} showValue status="pending" />);
    await screen.rerender(<Shape value={61} showValue status="error" statusLabels={{ error: 'Upload failed' }} />);
    // The amount leaves first: the two are never seen over each other.
    expect(screen.queryByRole('img')).toBeNull();
    await wait(120);
    expect(screen.getByRole('img', { name: 'Upload failed' })).toBeTruthy();
    expect(screen.getByRole('progressbar').props['aria-valuenow']).toBe(61);
    expect(played()).toEqual(['error']);
    await screen.rerender(<Shape value={61} showValue status="pending" />);
    expect(screen.queryByRole('img')).toBeNull();
    await screen.rerender(<Shape value={61} showValue status="success" />);
    await wait(120);
    expect(screen.getByRole('img', { name: 'Done' })).toBeTruthy();
    await wait(300);
    expect(played()).toEqual(['error', 'success']);
  });

  it('says nothing for one that mounts full', async () => {
    await render(<Progress value={100} showValue status="success" />);
    await wait(3000);
    expect(screen.getByRole('img', { name: 'Done' })).toBeTruthy();
    expect(played()).toEqual([]);
  });
});

describe('ProgressCircle', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('reports the same as the bar, with the value or children in the middle', async () => {
    const { rerender } = await render(<ProgressCircle value={1} max={4} showValue aria-label="Storage" />);
    expect(screen.getByRole('progressbar', { name: 'Storage' }).props['aria-valuenow']).toBe(25);
    expect(screen.getByText('25%')).toBeTruthy();
    await rerender(
      <ProgressCircle showValue aria-label="Storage">
        <Text>GB</Text>
      </ProgressCircle>
    );
    expect(screen.getByRole('progressbar', { name: 'Storage' }).props['aria-busy']).toBe(true);
    expect(screen.getByText('GB')).toBeTruthy();
  });
});
