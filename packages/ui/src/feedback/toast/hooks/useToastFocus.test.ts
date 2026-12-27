import type { FocusEvent } from 'react-native';

import { renderHook } from '@testing-library/react-native';

import type { WebElement } from '@/core/core.types';
import { rememberFocus, useToastFocus } from './useToastFocus';

jest.mock('@/core/core.constants', () => ({
  ...jest.requireActual('@/core/core.constants'),
  IS_WEB: true,
}));

const undo = {};
const field = { focus: jest.fn() };

const closeToast = async (activeElement: unknown) => {
  const before = { current: null as WebElement | null };
  const toaster = { contains: (node: unknown) => node === undo };
  rememberFocus(before)({ currentTarget: toaster, nativeEvent: { relatedTarget: field } } as unknown as FocusEvent);
  // From one toast to another: still the field from before them.
  rememberFocus(before)({ currentTarget: toaster, nativeEvent: { relatedTarget: undo } } as unknown as FocusEvent);
  const { result, rerender } = await renderHook(({ open }: { open: boolean }) => useToastFocus(open, before), {
    initialProps: { open: true },
  });
  result.current.current = { ...toaster, ownerDocument: { activeElement } } as unknown as WebElement;
  await rerender({ open: false });
};

describe('useToastFocus', () => {
  beforeEach(() => jest.clearAllMocks());

  it('gives focus back when the toast closes with focus in it', async () => {
    await closeToast(undo);
    expect(field.focus).toHaveBeenCalledTimes(1);
  });

  it('leaves focus that is elsewhere', async () => {
    await closeToast({});
    expect(field.focus).not.toHaveBeenCalled();
  });
});
