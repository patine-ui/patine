import { renderHook } from '@testing-library/react-native';

import { lightTheme } from '@/core/theme/theme.constants';
import type { TypedDateFieldProps } from '@/pickers/date/date.types';
import { useTypedDate } from './useTypedDate';
import { useTypedField } from './useTypedField';

/** How many timers wait once a line is drawn. */
const countTimers = async (enter?: TypedDateFieldProps['enter']) => {
  jest.clearAllTimers();
  const { unmount } = await renderHook(() => {
    const typed = useTypedDate({ value: null, range: false, locale: 'en-US', onCommit: jest.fn() });
    return useTypedField({
      typed,
      place: 'sheet',
      enter,
      range: false,
      label: 'Due',
      locale: 'en-US',
      theme: lightTheme,
      onEnter: () => true,
    });
  });
  const count = jest.getTimerCount();
  await unmount();
  return count;
};

describe('useTypedField on a phone', () => {
  beforeAll(() => jest.useFakeTimers());
  afterAll(() => jest.useRealTimers());

  it('sets no timer to go to the days: the tests of an app would have to wait for it', async () => {
    expect(await countTimers('days')).toBe(await countTimers());
  });
});
