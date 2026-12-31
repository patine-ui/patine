import { useLayoutEffect, useRef, useState } from 'react';

import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { Input } from './Input';

const heard = jest.fn();
const key = (name: string) => ({ nativeEvent: { key: name } });

/** As most apps write it: every handler reads the text from state. */
const Field = () => {
  const [text, setText] = useState('');
  const send = useRef<() => void>(() => undefined);
  // An app may keep its latest handler for itself, once it is drawn.
  useLayoutEffect(() => {
    send.current = () => heard('submit', text);
  });
  return (
    <Input
      aria-label="Note"
      value={text}
      onChangeText={setText}
      onSubmitEditing={() => send.current()}
      onBlur={() => heard('blur', text)}
      onKeyPress={(event) => heard(event.nativeEvent.key, text)}
    />
  );
};

const props = () => screen.getByLabelText('Note').props;

beforeEach(() => heard.mockClear());

describe('Input', () => {
  it('ends the writing only once the last letter is drawn, in the order it was ended', async () => {
    await render(<Field />);
    const { onChangeText, onKeyPress, onSubmitEditing, onBlur } = props();
    await act(async () => {
      onChangeText('hell');
      onChangeText('hello');
      onKeyPress(key('Enter'));
      onSubmitEditing({});
      onBlur({});
      expect(heard).not.toHaveBeenCalled();
    });
    expect(heard.mock.calls).toEqual([
      ['Enter', 'hello'],
      ['submit', 'hello'],
      ['blur', 'hello'],
    ]);
  });

  it('waits for nothing when nothing is on its way, nor with any other key', async () => {
    await render(<Field />);
    await act(async () => props().onChangeText('hello'));
    const { onChangeText, onKeyPress, onSubmitEditing } = props();
    await act(async () => {
      onSubmitEditing({});
      expect(heard).toHaveBeenLastCalledWith('submit', 'hello');
      onChangeText('hell');
      onKeyPress(key('Backspace'));
      expect(heard).toHaveBeenLastCalledWith('Backspace', 'hello');
    });
    expect(heard).toHaveBeenCalledTimes(2);
  });

  it('still ends when the app keeps the text as it was', async () => {
    const onSubmitEditing = jest.fn();
    await render(<Input aria-label="Note" value="full" onChangeText={() => undefined} onSubmitEditing={onSubmitEditing} />);
    const field = props();
    await act(async () => {
      field.onChangeText('fuller');
      field.onSubmitEditing({});
    });
    expect(onSubmitEditing).toHaveBeenCalledTimes(1);
  });

  describe('that selects its text as it takes the focus by itself', () => {
    it('comes with the text selected, and lets go of it once it has the focus', async () => {
      const onFocus = jest.fn();
      const drawn = (value: string) => <Input aria-label="Note" autoFocus selectTextOnFocus value={value} onFocus={onFocus} />;
      const view = await render(drawn('4567'));
      expect(props().selection).toEqual({ start: 0, end: 4 });
      await fireEvent(screen.getByLabelText('Note'), 'focus', { nativeEvent: {} });
      expect(props().selection).toBeUndefined();
      expect(onFocus).toHaveBeenCalledTimes(1);
      await view.rerender(drawn('1'));
      await fireEvent(screen.getByLabelText('Note'), 'blur', { nativeEvent: {} });
      expect(props().selection).toBeUndefined();
    });

    it("leaves the field's own selection, an empty field and one that was not asked", async () => {
      const own = { start: 2, end: 2 };
      const view = await render(<Input aria-label="Note" autoFocus selectTextOnFocus value="4567" selection={own} />);
      expect(props().selection).toEqual(own);
      await view.unmount();
      await render(
        <>
          <Input aria-label="Empty" autoFocus selectTextOnFocus />
          <Input aria-label="Pressed" selectTextOnFocus value="4567" />
          <Input aria-label="Plain" autoFocus value="4567" />
        </>
      );
      for (const name of ['Empty', 'Pressed', 'Plain']) expect(screen.getByLabelText(name).props.selection).toBeUndefined();
    });
  });
});
