import { renderHook } from '@testing-library/react-native';

import type { ButtonStatus } from '@/actions/button/button.types';
import { useStatusTrip } from './useStatusTrip';

const labels = { pending: 'Paying', success: 'Paid', error: 'Declined' };
const trip = (words: Partial<typeof labels> | undefined = labels) =>
  renderHook(({ shown }: { shown: ButtonStatus }) => useStatusTrip(shown, words), { initialProps: { shown: 'pending' } });

let mockReduced = false;
jest.mock('@/core/animation/hooks/useReducedMotion', () => ({ useReducedMotion: () => mockReduced }));

describe('useStatusTrip', () => {
  beforeEach(() => {
    mockReduced = false;
  });

  it('draws the mark where the ring closed or drained, once the word before it has left', async () => {
    const { result, rerender } = await trip();
    await rerender({ shown: 'success' });
    await rerender({ shown: 'success' });
    expect(result.current).toMatchObject({ ending: 'closed', lands: 300, wordOut: 220, markOut: 300, comes: 300 });
    await rerender({ shown: 'pending' });
    expect(result.current).toMatchObject({ lands: 0, wordOut: 0, comes: 80 });
    await rerender({ shown: 'error' });
    expect(result.current).toMatchObject({ ending: 'drained', lands: 230, wordOut: 150, markOut: 230, comes: 230 });
  });

  it('lets the ring leave first when a label puts the mark somewhere else', async () => {
    const { result, rerender } = await trip({ success: 'Paid' });
    await rerender({ shown: 'success' });
    expect(result.current).toMatchObject({ markOut: 300, markOutFor: 80, comes: 380 });
  });

  it('waits for nothing when reducing motion', async () => {
    mockReduced = true;
    const { result, rerender } = await trip();
    await rerender({ shown: 'success' });
    expect(result.current).toMatchObject({ lands: 0, wordOut: 0, comes: 0 });
  });
});
