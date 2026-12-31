import { fireEvent, render, screen } from '@testing-library/react-native';

import { Input } from './Input';

jest.mock('@/core/core.constants', () => ({
  ...jest.requireActual('@/core/core.constants'),
  IS_ANDROID: true,
}));

const input = () => screen.getByLabelText('Name');

describe('Input on Android', () => {
  it('selects its text as it takes the focus, and not again while it is typed in', async () => {
    const onFocus = jest.fn();
    const onBlur = jest.fn();
    await render(<Input aria-label="Name" selectTextOnFocus onFocus={onFocus} onBlur={onBlur} />);
    expect(input().props.selectTextOnFocus).toBe(true);
    await fireEvent(input(), 'focus', { nativeEvent: {} });
    expect(input().props.selectTextOnFocus).toBe(false);
    await fireEvent(input(), 'blur', { nativeEvent: {} });
    expect(input().props.selectTextOnFocus).toBe(true);
    expect([onFocus, onBlur].map((fn) => fn.mock.calls.length)).toEqual([1, 1]);
  });

  it('leaves the prop out where it was not asked for', async () => {
    await render(<Input aria-label="Name" />);
    await fireEvent(input(), 'focus', { nativeEvent: {} });
    expect(input().props.selectTextOnFocus).toBeUndefined();
  });

  it('selects by itself for `autoFocus` too, so nothing is set for it', async () => {
    await render(<Input aria-label="Name" autoFocus selectTextOnFocus value="4567" />);
    expect(input().props.selection).toBeUndefined();
  });
});
