import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { EmojiPicker } from './EmojiPicker';

jest.mock('@/core/core.constants', () => ({
  ...jest.requireActual('@/core/core.constants'),
  IS_WEB: true,
}));

// The test renderer's views can't say which comes first.
jest.mock('@/core/a11y/keyboard.utils', () => ({
  ...jest.requireActual('@/core/a11y/keyboard.utils'),
  inDocumentOrder: <T,>(items: readonly T[]) => items,
}));

describe('EmojiPicker on the web', () => {
  const { measureInWindow }: { measureInWindow: jest.Mock } = jest.requireActual(
    '@react-native/jest-preset/jest/MockNativeMethods'
  ).default;
  const trigger = { focus: jest.fn() };
  const listeners = new Set<(e: object) => void>();
  const pressEscape = async () => {
    const event = { key: 'Escape', preventDefault: jest.fn(), stopPropagation: jest.fn() };
    await act(async () => {
      for (const listener of [...listeners]) listener(event);
    });
    return event;
  };

  beforeEach(() => {
    trigger.focus.mockClear();
    measureInWindow.mockImplementation((callback: (...rect: number[]) => void) => callback(0, 100, 320, 40));
    Reflect.set(globalThis, 'document', {
      activeElement: trigger,
      addEventListener: (type: string, listener: (e: object) => void) => type === 'keydown' && listeners.add(listener),
      removeEventListener: (_type: string, listener: (e: object) => void) => listeners.delete(listener),
    });
  });
  afterEach(() => {
    measureInWindow.mockReset();
    listeners.clear();
    Reflect.deleteProperty(globalThis, 'document');
  });

  it('closes the skin tones on Escape, the popover before the menu, and gives focus back', async () => {
    await render(<EmojiPicker testID="emoji" onSelect={jest.fn()} showCategoryBar={false} />);
    await fireEvent(screen.getByTestId('emoji-grid'), 'layout', { nativeEvent: { layout: { width: 320, height: 300 } } });
    await fireEvent.press(screen.getByLabelText('Skin tone'));
    await fireEvent.changeText(screen.getByLabelText('Search emoji'), 'waving hand');
    await fireEvent(screen.getByLabelText('waving hand'), 'longPress');
    expect(screen.getByLabelText('waving hand, skin tone 1')).toBeTruthy();

    expect((await pressEscape()).stopPropagation).toHaveBeenCalled();
    expect(screen.queryByLabelText('waving hand, skin tone 1')).toBeNull();
    expect(screen.getByLabelText('Skin tone 1')).toBeTruthy();
    expect(trigger.focus).toHaveBeenCalledTimes(1);

    await pressEscape();
    expect(screen.queryByLabelText('Skin tone 1')).toBeNull();
    expect(trigger.focus).toHaveBeenCalledTimes(2);

    // Nothing left of its own to close: the key is the sheet's.
    expect((await pressEscape()).stopPropagation).not.toHaveBeenCalled();
  });
});
