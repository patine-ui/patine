import { Keyboard, TextInput } from 'react-native';

import { act, fireEvent, render, screen } from '@testing-library/react-native';

import * as scroll from '@/core/utils/scroll.utils';
import { TagInput } from '@/inputs/tags/TagInput';
import { Combobox } from './Combobox';

jest.mock('@/core/core.constants', () => ({
  ...jest.requireActual('@/core/core.constants'),
  SYSTEM: { os: 'android', version: '35' },
}));

describe('a list under a field, on Android', () => {
  const listeners = new Set<(event: unknown) => void>();
  const scrollToField = jest.spyOn(scroll, 'scrollToField').mockImplementation(() => {});
  const field = {};
  beforeEach(() => {
    listeners.clear();
    scrollToField.mockClear();
    jest.spyOn(TextInput.State, 'currentlyFocusedInput').mockReturnValue(field as never);
    jest.spyOn(Keyboard, 'addListener').mockImplementation(((_: string, listener: (event: unknown) => void) => {
      listeners.add(listener);
      return { remove: () => listeners.delete(listener) };
    }) as unknown as typeof Keyboard.addListener);
  });
  const keyboardShows = () =>
    act(() => {
      for (const listener of listeners) listener({ endCoordinates: { screenY: 500 } });
    });

  it.each([
    ['Combobox', <Combobox key="a" label="City" options={[{ label: 'Milan', value: 'Milan' }]} />],
    ['TagInput', <TagInput key="b" label="City" suggestions={['Milan']} />],
  ])('%s: comes into view with its field once the keyboard is up, only while it is open', async (_, input) => {
    await render(input);
    expect(listeners.size).toBe(0);
    await fireEvent(screen.getByLabelText('City'), 'focus');
    await keyboardShows();
    expect(scrollToField).toHaveBeenCalledWith(field, true, expect.objectContaining({}));
    await fireEvent(screen.getByLabelText('City'), 'blur');
    expect(listeners.size).toBe(0);
  });
});
