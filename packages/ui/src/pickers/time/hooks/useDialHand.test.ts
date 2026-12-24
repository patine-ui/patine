import { renderHook } from '@testing-library/react-native';

import * as animation from '@/core/animation/feel.utils';
import { lightTheme } from '@/core/theme/theme.constants';
import { useDialHand } from './useDialHand';

jest.mock('@/core/animation/feel.utils', () => ({
  __esModule: true,
  ...jest.requireActual('@/core/animation/feel.utils'),
}));

const { snap } = lightTheme.motion.springs;

describe('useDialHand', () => {
  afterEach(() => jest.restoreAllMocks());

  it('springs the short way round to a tapped number, and sticks to a finger', async () => {
    const spring = jest.spyOn(animation, 'springTo').mockImplementation(() => {});
    const dragging = { current: false };
    const { rerender } = await renderHook(({ angle }: { angle: number }) => useDialHand(angle, dragging, snap), {
      initialProps: { angle: 330 },
    });
    expect(spring).not.toHaveBeenCalled();
    await rerender({ angle: 30 });
    expect(spring).toHaveBeenLastCalledWith(expect.anything(), 390, snap);
    dragging.current = true;
    await rerender({ angle: 60 });
    expect(spring).toHaveBeenCalledTimes(1);
  });
});
