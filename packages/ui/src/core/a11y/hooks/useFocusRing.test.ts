import { act, renderHook } from '@testing-library/react-native';

import { cs } from '@/core/core.styles';
import { lightTheme } from '@/core/theme/theme.constants';
import { useFocusRing } from './useFocusRing';
import * as visible from './useFocusVisible';

describe('useFocusRing', () => {
  it('draws the theme ring for a keyboard, and no browser ring otherwise', async () => {
    const focus = { focusVisible: false, onFocus: jest.fn(), onBlur: jest.fn(), onPressIn: jest.fn() };
    const spy = jest.spyOn(visible, 'useFocusVisible').mockImplementation(() => focus);
    const { result, rerender } = await renderHook(() => useFocusRing(lightTheme));
    expect(result.current.style).toBe(cs.noOutline);
    await act(async () => {
      focus.focusVisible = true;
    });
    await rerender({});
    expect(result.current.style).toMatchObject({ outlineColor: lightTheme.colors.primary, outlineWidth: 2 });
    spy.mockRestore();
  });
});
