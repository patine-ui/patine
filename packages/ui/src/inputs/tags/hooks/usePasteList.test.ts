import { renderHook } from '@testing-library/react-native';

import type { WebPasteEvent } from '@/inputs/tags/tags.types';
import { usePasteList } from './usePasteList';

jest.mock('@/core/core.constants', () => ({
  ...jest.requireActual('@/core/core.constants'),
  IS_WEB: true,
}));

const setUp = async (enabled = true) => {
  let listener: ((e: WebPasteEvent) => void) | undefined;
  const input = {
    value: 'one two',
    selectionStart: 4,
    selectionEnd: 7,
    addEventListener: (_: string, fn: (e: WebPasteEvent) => void) => {
      listener = fn;
    },
    removeEventListener: jest.fn(),
  };
  const onPaste = jest.fn();
  const { unmount } = await renderHook(() => usePasteList({ current: input }, enabled, onPaste));
  return {
    input,
    onPaste,
    unmount,
    paste: (text: string) => {
      const preventDefault = jest.fn();
      listener?.({ clipboardData: { getData: () => text }, preventDefault });
      return preventDefault;
    },
  };
};

describe('usePasteList', () => {
  it('takes a paste of several lines, over what was selected', async () => {
    const { paste, onPaste } = await setUp();
    expect(paste('a\nb')).toHaveBeenCalled();
    expect(onPaste).toHaveBeenCalledWith('one a\nb');
  });

  it('leaves a paste of one line to the browser', async () => {
    const { paste, onPaste } = await setUp();
    expect(paste('a b\n')).not.toHaveBeenCalled();
    expect(onPaste).not.toHaveBeenCalled();
  });

  it('listens only while enabled, and stops when it goes', async () => {
    const off = await setUp(false);
    off.paste('a\nb');
    expect(off.onPaste).not.toHaveBeenCalled();
    const on = await setUp();
    await on.unmount();
    expect(on.input.removeEventListener).toHaveBeenCalled();
  });
});
