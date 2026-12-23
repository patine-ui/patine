import { renderHook } from '@testing-library/react-native';
import { useSharedValue } from 'react-native-reanimated';

import type { PagePositionOptions } from '@/core/animation/animation.types';
import { usePagePosition } from './usePagePosition';

const pageAt = async (offset: number, options: Partial<PagePositionOptions> = {}) => {
  const { result } = await renderHook(() =>
    usePagePosition(useSharedValue(offset), { count: 3, total: 3, step: 100, start: 0, sign: 1, ...options })
  );
  return result.current.get();
};

describe('usePagePosition', () => {
  it('follows the scroll from page to page, and stops at the ends', async () => {
    expect(await pageAt(0)).toBe(0);
    expect(await pageAt(150)).toBe(1.5);
    expect(await pageAt(260)).toBe(2);
    expect(await pageAt(-40)).toBe(0);
  });

  it("runs back to the first page between a loop's copies", async () => {
    expect(await pageAt(300, { total: 9 })).toBe(0);
    expect(await pageAt(250, { total: 9 })).toBe(1);
    expect(await pageAt(800, { total: 9 })).toBe(2);
  });

  it('counts right to left, where the first slide is furthest on a phone and at 0 in a browser', async () => {
    expect(await pageAt(200, { start: 200, sign: -1 })).toBe(0);
    expect(await pageAt(50, { start: 200, sign: -1 })).toBe(1.5);
    expect(await pageAt(-100, { start: 0, sign: -1 })).toBe(1);
  });

  it('stays on the first page until the slides are measured', async () => {
    expect(await pageAt(120, { step: 0 })).toBe(0);
  });
});
