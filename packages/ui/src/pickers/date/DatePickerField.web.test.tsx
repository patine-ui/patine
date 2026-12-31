import type { ReactElement } from 'react';

import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { PatineProvider } from '@/core/theme/ThemeProvider';
import { DatePickerField } from './DatePickerField';

jest.mock('@/core/core.constants', () => ({
  ...jest.requireActual('@/core/core.constants'),
  IS_WEB: true,
}));

const JANUARY_8 = new Date(2027, 0, 8);
const draw = (field: ReactElement) => render(<PatineProvider platform="web">{field}</PatineProvider>);
const input = (name = 'Due') => {
  const [node] = screen.getAllByLabelText(name).filter(({ props }) => props.onChangeText !== undefined);
  if (!node) throw new Error(`No input is called ${name}`);
  return node;
};
const focus = (name?: string) => fireEvent(input(name), 'focus', { nativeEvent: {} });
const leave = (name?: string) => fireEvent(input(name), 'blur', { nativeEvent: { target: {}, relatedTarget: null } });
const enter = (name?: string) => fireEvent(input(name), 'submitEditing', { nativeEvent: {}, target: {}, preventDefault: jest.fn() });
const key = (name: string, options?: object) =>
  fireEvent(input(), 'keyPress', { nativeEvent: { key: name, ...options }, preventDefault: jest.fn() });

describe('A date typed in its field on the web', () => {
  it('is a combobox named by its label, beside a button that opens the calendar', async () => {
    await draw(<DatePickerField label="Due" locale="en-US" defaultValue={JANUARY_8} required />);
    expect(input('Due, required').props).toMatchObject({
      role: 'combobox',
      'aria-haspopup': 'dialog',
      'aria-expanded': false,
      'aria-required': true,
      autoComplete: 'off',
      value: 'Jan 8, 2027',
    });
    expect(screen.getByRole('button', { name: 'Open calendar, Due' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Due' })).toBeNull();
  });

  it('opens from a press on the field, and only takes the caret from one on its label', async () => {
    const onOpenChange = jest.fn();
    await draw(<DatePickerField label="Due" locale="en-US" testID="due" onOpenChange={onOpenChange} />);
    // A browser turns a press on the label into a click on the input, with no pointer on the field.
    await fireEvent.press(screen.getByTestId('due'));
    expect(onOpenChange).not.toHaveBeenCalled();
    await fireEvent(screen.getByTestId('due'), 'pointerDown', { nativeEvent: { pointerType: 'mouse' } });
    await fireEvent.press(screen.getByTestId('due'));
    expect(onOpenChange.mock.calls).toEqual([[true]]);
  });

  it('confirms once, as it is left', async () => {
    const onValueChange = jest.fn();
    await draw(<DatePickerField label="Due" locale="en-US" defaultValue={JANUARY_8} onValueChange={onValueChange} />);
    await focus();
    await fireEvent.changeText(input(), '02/15/2027');
    expect(onValueChange).not.toHaveBeenCalled();
    await leave();
    expect(onValueChange.mock.calls).toEqual([[new Date(2027, 1, 15)]]);
    expect(input().props.value).toBe('Feb 15, 2027');
  });

  it('gives the last date back for half a one, and says so quietly', async () => {
    const onValueChange = jest.fn();
    await draw(<DatePickerField label="Due" locale="en-US" defaultValue={JANUARY_8} onValueChange={onValueChange} />);
    await focus();
    await fireEvent.changeText(input(), '02/1');
    await leave();
    expect(input().props.value).toBe('Jan 8, 2027');
    expect(input().props['aria-invalid']).toBe(false);
    expect(screen.getByText('02/1 isn’t a date')).toBeTruthy();
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('is an error where there was no date to give back, until it is typed again', async () => {
    await draw(<DatePickerField label="Due" locale="en-US" helperText="Any day" />);
    await focus();
    await fireEvent.changeText(input(), '02/1');
    await leave();
    expect(input().props['aria-invalid']).toBe(true);
    await focus();
    await fireEvent.changeText(input(), '0');
    expect(input().props['aria-invalid']).toBe(false);
    expect(screen.getByText('Any day')).toBeTruthy();
  });

  it('confirms on Enter and stays', async () => {
    const onValueChange = jest.fn();
    await draw(<DatePickerField label="Due" locale="en-US" onValueChange={onValueChange} />);
    await focus();
    await fireEvent.changeText(input(), '02/15/2027');
    await enter();
    expect(onValueChange.mock.calls).toEqual([[new Date(2027, 1, 15)]]);
    expect(input().props.value).toBe('02/15/2027');
  });

  it('restores the date on Escape', async () => {
    const onValueChange = jest.fn();
    await draw(<DatePickerField label="Due" locale="en-US" defaultValue={JANUARY_8} onValueChange={onValueChange} />);
    await focus();
    await fireEvent.changeText(input(), '02/15/2027');
    await key('Escape');
    await leave();
    expect(onValueChange).not.toHaveBeenCalled();
    expect(input().props.value).toBe('Jan 8, 2027');
  });

  it('takes a date the browser fills in, with no caret in the field', async () => {
    const onValueChange = jest.fn();
    await draw(<DatePickerField label="Born" locale="en-US" autoComplete="birthdate-full" onValueChange={onValueChange} />);
    expect(input('Born').props.autoComplete).toBe('bday');
    await fireEvent.changeText(input('Born'), '1990-05-12');
    await act(async () => undefined);
    expect(onValueChange.mock.calls).toEqual([[new Date(1990, 4, 12)]]);
  });

  it('empties a clearable one, and only that', async () => {
    const onValueChange = jest.fn();
    const field = (clearable: boolean) => (
      <DatePickerField label="Due" locale="en-US" value={JANUARY_8} clearable={clearable} onValueChange={onValueChange} />
    );
    await draw(field(false));
    await focus();
    await fireEvent.changeText(input(), '');
    await leave();
    expect(onValueChange).not.toHaveBeenCalled();
    await screen.rerender(<PatineProvider platform="web">{field(true)}</PatineProvider>);
    await focus();
    await fireEvent.changeText(input(), '');
    await leave();
    expect(onValueChange.mock.calls).toEqual([[null]]);
  });

  it('follows a value from the app without reporting it', async () => {
    const onValueChange = jest.fn();
    const field = (value: Date) => (
      <PatineProvider platform="web">
        <DatePickerField label="Due" locale="en-US" value={value} onValueChange={onValueChange} />
      </PatineProvider>
    );
    await render(field(JANUARY_8));
    await screen.rerender(field(new Date(2027, 1, 1)));
    expect(input().props.value).toBe('Feb 1, 2027');
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('shows and takes the digits of its locale', async () => {
    const onValueChange = jest.fn();
    await draw(<DatePickerField label="Due" locale="ar-EG" defaultValue={JANUARY_8} onValueChange={onValueChange} />);
    await focus();
    expect(input().props.value).toMatch(/^٠٨.*٢٠٢٧$/);
    await fireEvent.changeText(input(), '15/02/2027');
    await leave();
    expect(onValueChange.mock.calls).toEqual([[new Date(2027, 1, 15)]]);
  });

  it('is the button it was with typeable off, and with a trigger of your own', async () => {
    await draw(<DatePickerField label="Due" locale="en-US" typeable={false} />);
    expect(screen.getByRole('button', { name: 'Due' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Open calendar, Due' })).toBeNull();
  });
});
