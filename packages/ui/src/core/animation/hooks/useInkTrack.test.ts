import { renderHook } from '@testing-library/react-native';

import type { InkTrackState } from '@/core/animation/animation.types';
import { lightTheme } from '@/core/theme/theme.constants';
import { useInkTrack } from './useInkTrack';

const { heavy } = lightTheme.motion.springs;

interface Props {
  state: InkTrackState;
  at: number;
  rtl?: boolean;
}

const track = (initialProps: Props) =>
  renderHook(({ state, at, rtl = false }: Props) => useInkTrack(state, at, { spring: heavy, heavy, rtl }), { initialProps });

const placeOf = (style: object) => Number.parseFloat((style as { transform: [{ translateX: string }] }).transform[0].translateX);

describe('useInkTrack', () => {
  it('fills from the start to its amount, with no layout', async () => {
    const { result } = await track({ state: 'known', at: 0.25 });
    expect(placeOf(result.current.window)).toBe(0);
    expect(placeOf(result.current.fill)).toBe(-75);
  });

  it('fills from the right in a right-to-left language', async () => {
    const { result } = await track({ state: 'known', at: 0.25, rtl: true });
    expect(placeOf(result.current.fill)).toBe(75);
  });

  it('becomes the known amount from the unknown one, and stays there when held', async () => {
    const { result, rerender } = await track({ state: 'unknown', at: 0 });
    await rerender({ state: 'known', at: 0.61 });
    await rerender({ state: 'held', at: 0.61 });
    await rerender({ state: 'held', at: 0.9 });
    expect(result.current.length.get()).toBeCloseTo(0.61);
    expect(placeOf(result.current.window)).toBeCloseTo(0);
  });
});
