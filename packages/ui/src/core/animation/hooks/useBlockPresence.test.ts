import type { LayoutChangeEvent } from 'react-native';

import { act, renderHook } from '@testing-library/react-native';

import { SIGNATURE_SPRINGS } from '@/core/animation/animation.constants';
import { useBlockPresence } from './useBlockPresence';

const layout = (height: number) => ({ nativeEvent: { layout: { height } } }) as LayoutChangeEvent;
const settle = () => act(async () => jest.runAllTimers());
const setup = (appear: boolean) =>
  renderHook(({ visible }: { visible: boolean }) => useBlockPresence({ visible, appear, margin: 12, spring: SIGNATURE_SPRINGS.heavy }), {
    initialProps: { visible: true },
  });

describe('useBlockPresence', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('lands from out of sight, or is there from the first draw', async () => {
    const landing = await setup(true);
    expect(landing.result.current.style.opacity).toBe(0);
    const there = await setup(false);
    expect(there.result.current.style).toMatchObject({ opacity: 1, marginBottom: 12 });
  });

  it('gives back its room and its margin as it leaves, then unmounts', async () => {
    const { result, rerender } = await setup(false);
    await act(() => result.current.onLayout(layout(80)));
    await rerender({ visible: false });
    await rerender({ visible: false });
    expect(result.current.style).toMatchObject({ opacity: 0, marginBottom: -80 });
    await settle();
    expect(result.current.mounted).toBe(false);
  });
});
