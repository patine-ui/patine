import type { RefObject } from 'react';

import { act, renderHook } from '@testing-library/react-native';

import type { HostRef } from '@/core/core.types';
import { useTypingFocus } from './useTypingFocus';

const mockCalls: string[] = [];
jest.mock('@/core/core.constants', () => ({
  ...jest.requireActual('@/core/core.constants'),
  IS_WEB: true,
}));
jest.mock('@/core/a11y/keyboard.utils', () => ({ dropCaret: () => mockCalls.push('dropCaret') }));

const wheelRef = { current: { focus: () => mockCalls.push('focus wheel') } } as unknown as RefObject<HostRef>;

describe('useTypingFocus', () => {
  beforeEach(() => {
    mockCalls.length = 0;
  });

  it('drops the caret and focuses the wheel when a typed value closes the field', async () => {
    const { unmount } = await renderHook(() => useTypingFocus(wheelRef));
    await unmount();
    expect(mockCalls).toEqual(['dropCaret', 'focus wheel']);
  });

  it('leaves focus alone once it went elsewhere', async () => {
    const { result, unmount } = await renderHook(() => useTypingFocus(wheelRef));
    await act(() => result.current());
    await unmount();
    expect(mockCalls).toEqual([]);
  });
});
