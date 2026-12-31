import { StyleSheet } from 'react-native';

import { fireEvent, render, screen } from '@testing-library/react-native';

import { DatePickerField } from './DatePickerField';

jest.mock('@/core/core.constants', () => ({
  ...jest.requireActual('@/core/core.constants'),
  IS_ANDROID: true,
}));

const input = () => screen.getAllByLabelText('Due').find(({ props }) => props.onChangeText !== undefined);
const line = () => {
  const { value, selection } = input()?.props ?? {};
  return [value, selection?.start, selection?.end];
};

describe('A date typed on Android', () => {
  it('selects the date itself, and goes on from each digit in the order Android reports them', async () => {
    await render(<DatePickerField label="Due" locale="en-US" defaultValue={new Date(2027, 0, 14)} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Due' }));
    const send = (type: string, nativeEvent: object) => fireEvent(input() as never, type, { nativeEvent });
    const select = (start: number, end = start) => send('selectionChange', { selection: { start, end } });
    const change = async (text: string) => {
      await send('change', { text, selection: { start: text.length, end: text.length } });
      await fireEvent.changeText(input() as never, text);
      await select(text.length);
    };

    // The phone's own way selects at the next layout, which can come after the first digit.
    expect(input()?.props.selectTextOnFocus).toBe(false);
    await send('focus', {});
    expect(line()).toEqual(['01/14/2027', 0, 10]);
    // The press that entered the line lands on a digit; a second one there places the caret.
    await select(5);
    expect(line()).toEqual(['01/14/2027', 0, 10]);
    await send('pressIn', {});
    await select(5);
    expect(line()).toEqual(['01/14/2027', 5, 5]);
    await select(0, 10);
    await select(10);
    await change('1');
    expect(line()).toEqual(['1', 1, 1]);
    await change('11');
    expect(line()).toEqual(['11/', 3, 3]);
    // A transparent text would be drawn in black.
    expect(StyleSheet.flatten(input()?.props.style).color).toMatch(/^#.{6}01$/);
  });
});
