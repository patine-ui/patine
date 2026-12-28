import type { RefObject } from 'react';
import type { HostInstance } from 'react-native';

import { renderHook } from '@testing-library/react-native';

import { useReturnFocus } from './useReturnFocus';

const mockItem = { focus: jest.fn() };
jest.mock('@/core/core.constants', () => ({
  ...jest.requireActual('@/core/core.constants'),
  IS_WEB: true,
}));
jest.mock('@/core/a11y/keyboard.utils', () => ({ focusedElement: () => mockItem }));

const button = { focus: jest.fn() };
const closeWith = async (current: unknown) => {
  const returnTo = { current } as RefObject<HostInstance | null>;
  const { rerender } = await renderHook(({ open }: { open: boolean }) => useReturnFocus(open, returnTo), { initialProps: { open: true } });
  await rerender({ open: false });
};

describe('useReturnFocus with a place to return to, on the web', () => {
  beforeEach(() => jest.clearAllMocks());

  it('focuses it instead of what had focus, and leaves the page where it is', async () => {
    await closeWith(button);
    expect(button.focus).toHaveBeenCalledTimes(1);
    expect(button.focus).toHaveBeenCalledWith({ preventScroll: true });
    expect(mockItem.focus).not.toHaveBeenCalled();
  });

  it('focuses what had focus when that place is gone', async () => {
    await closeWith(null);
    expect(mockItem.focus).toHaveBeenCalledTimes(1);
  });
});
