import { renderHook } from '@testing-library/react-native';

import type { ButtonStatus } from '@/actions/button/button.types';
import { useStatusTrip } from './useStatusTrip';

const trip = (initialProps: { shown: ButtonStatus }) =>
  renderHook(({ shown }: { shown: ButtonStatus }) => useStatusTrip(shown), { initialProps });

let mockReduced = false;
jest.mock('@/core/animation/hooks/useReducedMotion', () => ({ useReducedMotion: () => mockReduced }));

describe('useStatusTrip', () => {
  beforeEach(() => {
    mockReduced = false;
  });

  it('closes the ring before the check of a success it ran for', async () => {
    const { result, rerender } = await trip({ shown: 'pending' });
    await rerender({ shown: 'success' });
    await rerender({ shown: 'success' });
    expect(result.current).toEqual({ ending: 'closed', after: 300 });
  });

  it('has nothing to wait for on an error, or on a success that came with no wait', async () => {
    const { result, rerender } = await trip({ shown: 'pending' });
    await rerender({ shown: 'error' });
    expect(result.current).toEqual({ ending: 'drained', after: 0 });
    await rerender({ shown: 'idle' });
    await rerender({ shown: 'success' });
    expect(result.current.after).toBe(0);
  });

  it('waits for nothing when reducing motion', async () => {
    mockReduced = true;
    const { result, rerender } = await trip({ shown: 'pending' });
    await rerender({ shown: 'success' });
    expect(result.current.after).toBe(0);
  });
});
