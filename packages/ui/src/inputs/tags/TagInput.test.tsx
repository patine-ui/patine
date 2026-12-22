import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { TagInput } from './TagInput';

const input = () => screen.getByLabelText('Topics');
const type = (text: string) => fireEvent.changeText(input(), text);
const enter = () => fireEvent(input(), 'submitEditing', { nativeEvent: {} });
const key = (name: string, event = {}) => fireEvent(input(), 'keyPress', { nativeEvent: { key: name, ...event } });
const removeButtons = () => screen.queryAllByRole('button').map((b) => b.props['aria-label'] ?? b.props.accessibilityLabel);

describe('TagInput', () => {
  it('adds with Enter and with a comma, and clears the text', async () => {
    const onValueChange = jest.fn();
    await render(<TagInput label="Topics" defaultValue={['Design']} onValueChange={onValueChange} />);
    expect(onValueChange).not.toHaveBeenCalled();
    await type('Code');
    await enter();
    expect(onValueChange).toHaveBeenLastCalledWith(['Design', 'Code']);
    await type('Motion,');
    expect(onValueChange).toHaveBeenLastCalledWith(['Design', 'Code', 'Motion']);
    expect(input().props.value).toBe('');
  });

  it('keeps what it refuses in the text, says why, and does not try again at every key', async () => {
    const onValueChange = jest.fn();
    await render(<TagInput label="Topics" defaultValue={['a']} max={3} onValueChange={onValueChange} />);
    await type('A, b, c, d');
    expect(onValueChange).toHaveBeenLastCalledWith(['a', 'b', 'c']);
    expect(input().props.value).toBe('A, d');
    expect(screen.getByText('A is already added')).toBeTruthy();
    await type('A, de');
    expect(input().props.value).toBe('A, de');
    expect(screen.queryByText('A is already added')).toBeNull();
    expect(onValueChange).toHaveBeenCalledTimes(1);
  });

  it('waits for an input method to finish a word', async () => {
    const onValueChange = jest.fn();
    await render(<TagInput label="Topics" onValueChange={onValueChange} />);
    await fireEvent(input(), 'change', { nativeEvent: { isComposing: true } });
    await type('に,');
    expect(onValueChange).not.toHaveBeenCalled();
    await fireEvent(input(), 'change', { nativeEvent: { isComposing: false } });
    await type('日本, ');
    expect(onValueChange).toHaveBeenLastCalledWith(['日本']);
  });

  it('removes the last with Backspace on empty text only, and any with its button', async () => {
    const onValueChange = jest.fn();
    const now = jest.spyOn(Date, 'now');
    const backspaceAt = async (at: number, event = {}) => {
      now.mockReturnValue(at);
      await key('Backspace', event);
    };
    await render(<TagInput label="Topics" defaultValue={['a', 'b', 'c']} onValueChange={onValueChange} />);
    await type('x');
    await backspaceAt(1000);
    await type('');
    await backspaceAt(1500, { repeat: true });
    // A phone repeats a held key without saying so.
    await backspaceAt(1580);
    await backspaceAt(1660);
    expect(onValueChange).not.toHaveBeenCalled();
    await backspaceAt(1900);
    now.mockRestore();
    expect(onValueChange).toHaveBeenLastCalledWith(['a', 'b']);
    await fireEvent.press(screen.getByRole('button', { name: 'Remove a' }));
    expect(onValueChange).toHaveBeenLastCalledWith(['b']);
  });

  it('adds the text on blur, unless there are suggestions', async () => {
    const onValueChange = jest.fn();
    const { rerender } = await render(<TagInput label="Topics" onValueChange={onValueChange} />);
    await type('a');
    await fireEvent(input(), 'blur');
    expect(onValueChange).toHaveBeenLastCalledWith(['a']);
    await rerender(<TagInput label="Topics" suggestions={['bc']} onValueChange={onValueChange} />);
    await type('b');
    await fireEvent(input(), 'blur');
    expect(onValueChange).toHaveBeenCalledTimes(1);
  });

  it('offers suggestions while focused, without the added ones', async () => {
    const onValueChange = jest.fn();
    await render(
      <TagInput label="Topics" defaultValue={['Design']} suggestions={['Design', 'Code', 'Copy, web']} onValueChange={onValueChange} />
    );
    await fireEvent(input(), 'focus');
    expect(screen.queryByLabelText('Design')).toBeNull();
    await fireEvent.press(screen.getByLabelText('Copy, web'));
    expect(onValueChange).toHaveBeenLastCalledWith(['Design', 'Copy, web']);
  });

  it('shows the tags without buttons when read only or disabled', async () => {
    const { rerender } = await render(<TagInput label="Topics" defaultValue={['a']} readOnly />);
    expect(screen.getByText('a')).toBeTruthy();
    expect(removeButtons()).toEqual([]);
    await rerender(<TagInput label="Topics" defaultValue={['a']} disabled />);
    expect(removeButtons()).toEqual([]);
  });

  it('draws a removed tag until it has folded away, hidden from screen readers', async () => {
    await render(<TagInput label="Topics" defaultValue={['a', 'b']} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Remove a' }));
    expect(removeButtons()).toEqual(['Remove b']);
    await waitFor(() => expect(screen.queryByText('a', { includeHiddenElements: true })).toBeNull());
    expect(screen.getByText('b')).toBeTruthy();
  });

  it('keeps its placeholder as its name once a tag hides it', async () => {
    await render(<TagInput placeholder="Topics" defaultValue={['a']} />);
    expect(input().props.placeholder).toBeUndefined();
  });
});
