import { Keyboard, StyleSheet } from 'react-native';

import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { PatineProvider } from '@/core/theme/ThemeProvider';
import { DatePickerField } from './DatePickerField';

const JANUARY_8 = new Date(2027, 0, 8);
const input = (name: string) => {
  const [node] = screen.getAllByLabelText(name).filter(({ props }) => props.onChangeText !== undefined);
  if (!node) throw new Error(`No input is called ${name}`);
  return node;
};
const openSheet = () => fireEvent.press(screen.getByRole('button', { name: 'Due' }));
const press = (name: string | RegExp) => fireEvent.press(screen.getByRole('button', { name }));

/** Types as a keyboard does: a key at a time, over what the field then shows. */
const type = async (name: string, keys: string, from = '') => {
  let text = from;
  for (const key of keys) {
    await fireEvent.changeText(input(name), text + key);
    text = input(name).props.value;
  }
};

describe('A date typed in the sheet', () => {
  it('rests in words, and takes no focus of its own', async () => {
    await render(<DatePickerField label="Due" locale="en-US" defaultValue={JANUARY_8} />);
    await openSheet();
    expect(input('Due').props.value).toBe('Jan 8, 2027');
    expect(input('Due').props.autoFocus).toBeFalsy();
  });

  it('puts the separators in, moves the calendar, and confirms once with Done', async () => {
    const onValueChange = jest.fn();
    await render(<DatePickerField label="Due" locale="en-US" defaultValue={JANUARY_8} onValueChange={onValueChange} />);
    await openSheet();
    await fireEvent(input('Due'), 'focus', { nativeEvent: {} });
    expect(input('Due').props.value).toBe('01/08/2027');
    await type('Due', '02152027');
    expect(input('Due').props.value).toBe('02/15/2027');
    expect(screen.getByText('February 2027')).toBeTruthy();
    expect(onValueChange).not.toHaveBeenCalled();
    await press('Done');
    expect(onValueChange.mock.calls).toEqual([[new Date(2027, 1, 15)]]);
  });

  it('starts another date with the first digit, though iOS has dropped the selection', async () => {
    await render(<DatePickerField label="Due" locale="en-US" defaultValue={JANUARY_8} />);
    await openSheet();
    await fireEvent(input('Due'), 'focus', { nativeEvent: {} });
    await type('Due', '02152027', '01/08/2027');
    expect(input('Due').props.value).toBe('02/15/2027');
  });

  it('shows every week, however high an app makes them, and clips only while it folds', async () => {
    await render(<DatePickerField label="Due" locale="en-US" defaultValue={JANUARY_8} styles={{ week: { marginVertical: 4 } }} />);
    await openSheet();
    const clips = () => {
      let node: ReturnType<typeof screen.getByLabelText> | null = screen.getByLabelText(/January 20, 2027/);
      const found: object[] = [];
      for (; node; node = node.parent) {
        const style = StyleSheet.flatten(node.props.style) ?? {};
        if (typeof node.type === 'string' && style.height !== undefined && style.overflow === 'hidden') found.push(style);
      }
      return found;
    };
    expect(clips().filter((style) => (style as { height: unknown }).height === 6 * 44)).toEqual([]);
  });

  it('says why, and stays open, when Done comes before there is a date to pick', async () => {
    const onValueChange = jest.fn();
    await render(
      <DatePickerField label="Due" locale="en-US" maxDate={new Date(2027, 2, 31)} defaultValue={JANUARY_8} onValueChange={onValueChange} />
    );
    await openSheet();
    await type('Due', '0414');
    expect(screen.queryByText(/isn’t a date/)).toBeNull();
    await press('Done');
    expect(screen.getByText('04/14/ isn’t a date')).toBeTruthy();
    await type('Due', '2027', '04/14/');
    expect(screen.getByText('Choose Mar 31, 2027 or earlier')).toBeTruthy();
    await press('Done');
    expect(screen.getByText('Choose Mar 31, 2027 or earlier')).toBeTruthy();
    await press('Cancel');
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('lets a day that is pressed win over half a date', async () => {
    const onValueChange = jest.fn();
    await render(<DatePickerField label="Due" locale="en-US" defaultValue={JANUARY_8} onValueChange={onValueChange} />);
    await openSheet();
    await type('Due', '031');
    await fireEvent.press(screen.getByLabelText(/January 20, 2027/));
    expect(input('Due').props.value).toBe('Jan 20, 2027');
    await press('Done');
    expect(onValueChange.mock.calls).toEqual([[new Date(2027, 0, 20)]]);
  });

  it('types a range in two inputs, each with its name', async () => {
    const onValueChange = jest.fn();
    await render(<DatePickerField mode="range" label="Due" locale="en-US" onValueChange={onValueChange} />);
    await openSheet();
    expect(screen.getByRole('button', { name: 'Done' })).toBeDisabled();
    await type('Due, Start', '01142027');
    await press('Done');
    expect(input('Due, End')).toBeTruthy();
    expect(onValueChange).not.toHaveBeenCalled();
    await type('Due, End', '01222027');
    await press('Done');
    expect(onValueChange.mock.calls).toEqual([[{ start: new Date(2027, 0, 14), end: new Date(2027, 0, 22) }]]);
  });

  it.each(['the sheet', 'the keyboard'])('confirms a whole date and closes with one Done of %s', async (whose) => {
    const [onValueChange, onOpenChange] = [jest.fn(), jest.fn()];
    await render(<DatePickerField label="Due" locale="en-US" onValueChange={onValueChange} onOpenChange={onOpenChange} />);
    await openSheet();
    onOpenChange.mockClear();
    await type('Due', '01142027');
    if (whose === 'the sheet') await press('Done');
    else await fireEvent(input('Due'), 'submitEditing', { nativeEvent: { text: '01/14/2027' }, preventDefault: jest.fn() });
    expect(onValueChange.mock.calls).toEqual([[new Date(2027, 0, 14)]]);
    expect(onOpenChange.mock.calls).toEqual([[false]]);
  });

  it.each([
    ['en-US', 'ltr', 'ltr', ['0', '01/', '01/1']],
    ['en-US', 'rtl', 'ltr', ['0', '01/', '01/1']],
    ['he-IL', 'rtl', 'ltr', ['0', '01.', '01.1']],
    ['he-IL', 'ltr', 'ltr', ['0', '01.', '01.1']],
    ['fa-IR', 'rtl', 'ltr', ['۰', '۰۱', '۰۱۱']],
    ['ar-EG', 'rtl', 'rtl', ['٠']],
    ['ar-EG', 'ltr', 'rtl', ['٠']],
  ] as const)('keeps one order from the first digit on, %s in a page that runs %s', async (locale, dir, line, shown) => {
    await render(
      <PatineProvider dir={dir}>
        <DatePickerField label="Due" locale={locale} />
      </PatineProvider>
    );
    await openSheet();
    await fireEvent(input('Due'), 'focus', { nativeEvent: {} });
    const said: string[] = [];
    for (const key of ['0', '1', '1'].slice(0, shown.length)) {
      await fireEvent.changeText(input('Due'), input('Due').props.value + key);
      const { value, style, keyboardType } = input('Due').props;
      said.push(value);
      // The input only holds the digits; the one line that is drawn has a direction of its own.
      expect(StyleSheet.flatten(style)).toMatchObject({ color: 'transparent', writingDirection: line });
      expect(keyboardType).toBe('ascii-capable-number-pad');
      const drawn = screen.getAllByText(line === 'rtl' ? value : `\u202d${value}\u202c`, { includeHiddenElements: true }).pop();
      expect(StyleSheet.flatten(drawn?.props.style)?.color).not.toBe('transparent');
      expect(StyleSheet.flatten(drawn?.parent?.props.style)).toMatchObject({ writingDirection: line });
      expect(StyleSheet.flatten(drawn?.parent?.parent?.props.style)).toMatchObject({ direction: line });
    }
    expect(said).toEqual(shown);
  });

  /** A phone's report of a change, then of its caret. */
  const report = async (text: string, caret: number) => {
    const selection = { start: caret, end: caret };
    await fireEvent(input('Due'), 'change', { nativeEvent: { text, selection } });
    await fireEvent.changeText(input('Due'), text);
    await fireEvent(input('Due'), 'selectionChange', { nativeEvent: { text, selection } });
  };
  const line = () => {
    const { value, selection } = input('Due').props;
    return [value, selection?.start, selection?.end];
  };

  it('goes on from the last digit, wherever the phone left its caret', async () => {
    await render(<DatePickerField label="Due" locale="en-US" defaultValue={JANUARY_8} />);
    await openSheet();
    expect(input('Due').props.selection).toBeUndefined();
    await fireEvent(input('Due'), 'focus', { nativeEvent: {} });
    await fireEvent(input('Due'), 'selectionChange', { nativeEvent: { text: 'Jan 8, 2027', selection: { start: 0, end: 11 } } });
    expect(line()).toEqual(['01/08/2027', 0, 10]);
    await report('101/08/2027', 1);
    expect(line()).toEqual(['1', 1, 1]);
    await report('51', 1);
    expect(line()).toEqual(['15/', 3, 3]);
  });

  it('keeps up with keys that come before our text is drawn', async () => {
    await render(<DatePickerField label="Due" locale="en-US" defaultValue={JANUARY_8} />);
    await openSheet();
    await fireEvent(input('Due'), 'focus', { nativeEvent: {} });
    let typed = '';
    for (const key of '02152027') {
      typed += key;
      await report(typed, typed.length);
    }
    expect(line()).toEqual(['02/15/2027', 10, 10]);
  });

  it('types where the user puts the caret', async () => {
    await render(<DatePickerField label="Due" locale="en-US" />);
    await openSheet();
    await fireEvent(input('Due'), 'focus', { nativeEvent: {} });
    await type('Due', '02152027');
    await fireEvent(input('Due'), 'selectionChange', { nativeEvent: { text: '02/15/2027', selection: { start: 5, end: 5 } } });
    await report('02/1/2027', 4);
    await report('02/18/2027', 5);
    expect(line()).toEqual(['02/18/2027', 5, 5]);
  });

  it('keeps the caret for a tap beside the digits, which a ScrollView behind the sheet has taken', async () => {
    await render(<DatePickerField label="Due" locale="en-US" />);
    await openSheet();
    const touch = { nativeEvent: { touches: [{}], pageX: 20, pageY: 20 } };
    const focus = (jest.requireActual('@react-native/jest-preset/jest/MockNativeMethods') as { default: { focus: jest.Mock } }).default
      .focus;
    focus.mockClear();
    await fireEvent(input('Due'), 'touchStart', touch);
    await fireEvent(input('Due'), 'touchEnd', touch);
    expect(focus).toHaveBeenCalledTimes(1);
  });

  it('forgets what was typed when it is cancelled', async () => {
    await render(<DatePickerField label="Due" locale="en-US" defaultValue={JANUARY_8} />);
    await openSheet();
    await type('Due', '02152027');
    await press('Cancel');
    await openSheet();
    expect(input('Due').props.value).toBe('Jan 8, 2027');
  });

  it('folds the calendar to the week of the date while the keyboard is up', async () => {
    const on: [string, (e: object) => void][] = [];
    const say = (event: string) =>
      act(async () => {
        for (const [name, listener] of on) if (name === event) listener({ duration: 0, endCoordinates: { height: 300, screenY: 500 } });
      });
    const listen = jest.spyOn(Keyboard, 'addListener').mockImplementation(((name: string, listener: (e: object) => void) => {
      on.push([name, listener]);
      return { remove: jest.fn() };
    }) as unknown as typeof Keyboard.addListener);
    await render(<DatePickerField label="Due" locale="en-US" defaultValue={JANUARY_8} />);
    await openSheet();
    expect(screen.getByLabelText(/January 20, 2027/)).toBeTruthy();
    await say('keyboardWillShow');
    await act(async () => new Promise<void>((resolve) => setTimeout(resolve, 1500)));
    expect(screen.getByLabelText(/January 8, 2027/)).toBeTruthy();
    expect(screen.queryByLabelText(/January 20, 2027/)).toBeNull();
    await say('keyboardWillHide');
    expect(screen.getByLabelText(/January 20, 2027/)).toBeTruthy();
    listen.mockRestore();
  });

  it.each([
    ['typeable is off', { typeable: false }],
    ['it is a wheel', { display: 'wheel' as const }],
    ['it holds several dates', { mode: 'multiple' as const }],
    ['the locale asks for another calendar', { locale: 'fa-IR-u-ca-persian' }],
    ['it opens in place', { presentation: 'inline' as const }],
  ])('has no line when %s', async (_, props) => {
    await render(<DatePickerField label="Due" locale="en-US" {...(props as object)} />);
    await openSheet();
    expect(screen.queryAllByLabelText('Due').filter((node) => node.props.onChangeText)).toEqual([]);
  });
});
