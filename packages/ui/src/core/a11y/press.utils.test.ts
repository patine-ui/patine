import type { KeyDownEvent } from 'react-native';

import { pressWithKeys } from './press.utils';

describe('pressWithKeys', () => {
  const pressed = (key: string, role: string, tagName = 'DIV') => {
    const click = jest.fn();
    const target = { getAttribute: () => role, tagName, click };
    pressWithKeys({
      nativeEvent: { key },
      target,
      currentTarget: target,
      preventDefault: jest.fn(),
      stopPropagation: jest.fn(),
    } as unknown as KeyDownEvent);
    return click.mock.calls.length > 0;
  };

  it('presses what React Native Web leaves out, and nothing twice', () => {
    expect(pressed(' ', 'checkbox')).toBe(true);
    expect(pressed(' ', 'button')).toBe(false);
    expect(pressed(' ', 'link')).toBe(false);
    expect(pressed('Enter', 'checkbox')).toBe(false);
    expect(pressed('Enter', 'link')).toBe(true);
    expect(pressed('Enter', 'link', 'A')).toBe(false);
  });
});
