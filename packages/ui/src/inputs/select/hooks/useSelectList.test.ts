import { AccessibilityInfo, type HostInstance } from 'react-native';

import { act, renderHook } from '@testing-library/react-native';

import { defaultFilter } from '@/inputs/select/select.utils';
import { useSelectList } from './useSelectList';

let mockWeb = false;
jest.mock('@/core/core.constants', () => ({
  ...jest.requireActual('@/core/core.constants'),
  get IS_WEB() {
    return mockWeb;
  },
}));

describe('useSelectList retry', () => {
  afterEach(() => {
    mockWeb = false;
  });

  const setup = async () => {
    const { result } = await renderHook(() => useSelectList<string>({ loadOptions: jest.fn() }, defaultFilter, Object.is));
    const focus = jest.fn();
    result.current.listRef.current = { focus } as unknown as HostInstance;
    return {
      result,
      focus,
    };
  };

  it('moves focus to the list on the web, since the pressed button goes away', async () => {
    mockWeb = true;
    const { result, focus } = await setup();
    await act(() => result.current.retry('Loading…'));
    expect(focus).toHaveBeenCalledTimes(1);
  });

  it('says it is loading, and leaves focus alone on phones', async () => {
    const say = jest.spyOn(AccessibilityInfo, 'announceForAccessibilityWithOptions');
    const { result, focus } = await setup();
    await act(() => result.current.retry('Loading…'));
    expect(say).toHaveBeenCalledWith('Loading…', expect.anything());
    expect(focus).not.toHaveBeenCalled();
  });
});
