import { createRef, type ReactElement, useState } from 'react';
import { TextInput } from 'react-native';

import { act, render, screen, userEvent } from '@testing-library/react-native';

import { Button } from '@/actions/button/Button';
import type { ButtonProps } from '@/actions/button/button.types';
import { DatePickerField } from '@/pickers/date/DatePickerField';
import { Checkbox } from './checkbox/Checkbox';
import { CheckboxGroup } from './checkbox/CheckboxGroup';
import { NumberField } from './field/NumberField';
import { Stepper } from './field/Stepper';
import { RadioGroup } from './radio/RadioGroup';
import { ChipGroup } from './segmented/ChipGroup';
import { SegmentedControl } from './segmented/SegmentedControl';
import { Select } from './select/Select';
import { SignaturePad } from './signature/SignaturePad';
import * as signature from './signature/signature.utils';
import { Switch } from './switch/Switch';
import { TagInput } from './tags/TagInput';
import { TextField } from './textfield/TextField';

jest.mock('@/core/core.constants', () => ({
  ...jest.requireActual('@/core/core.constants'),
  IS_WEB: true,
}));

// Their order on the page, which only a browser knows.
jest.mock('@/core/a11y/keyboard.utils', () => ({
  ...jest.requireActual('@/core/a11y/keyboard.utils'),
  inDocumentOrder: (items: unknown) => items,
}));

// The page: a form, and where its events end up. The inputs are the test renderer's, so they are told of both.
const mockForm = { elements: [] };
const mockListeners = new Set<(e: object) => void>();
const mockPage = {
  addEventListener: (_: string, listener: (e: object) => void) => mockListeners.add(listener),
  removeEventListener: (_: string, listener: (e: object) => void) => mockListeners.delete(listener),
};
beforeAll(async () => {
  const input = createRef<object>();
  await render(<input ref={input as never} />);
  for (const kind of [Object.getPrototypeOf(input.current), TextInput.prototype])
    Object.assign(kind, { form: mockForm, getRootNode: () => mockPage });
});

const reset = (event: object = {}) =>
  act(async () => {
    for (const listener of mockListeners) listener({ target: mockForm, defaultPrevented: false, ...event });
  });
const OPTIONS = [
  { value: 'a', label: 'A' },
  { value: 'b', label: 'B' },
];
const press = (role: 'checkbox' | 'switch' | 'radio' | 'button', name: string) => () =>
  userEvent.setup().press(screen.getByRole(role, { name }));

const Controlled = ({ onChange }: { onChange: jest.Mock }) => {
  const [name, setName] = useState('');
  const [on, setOn] = useState(false);
  const say =
    <T,>(set: (value: T) => void) =>
    (value: T) => {
      onChange(value);
      set(value);
    };
  return (
    <>
      <TextField name="t" label="T" value={name} onValueChange={say(setName)} />
      <Checkbox name="c" label="C" checked={on} onCheckedChange={say(setOn)} />
      <Select name="s" label="S" options={OPTIONS} value="b" onValueChange={onChange} />
      <DatePickerField name="d" label="D" value={new Date(2026, 0, 5)} onValueChange={onChange} />
    </>
  );
};

describe('A form that is reset', () => {
  it.each<[string, (onChange: jest.Mock) => ReactElement, () => Promise<void>, unknown]>([
    ['Checkbox', (on) => <Checkbox name="x" label="A" onCheckedChange={on} />, press('checkbox', 'A'), false],
    ['Switch', (on) => <Switch name="x" label="A" defaultChecked onCheckedChange={on} />, press('switch', 'A'), true],
    [
      'CheckboxGroup',
      (on) => <CheckboxGroup name="x" options={OPTIONS} defaultValue={['a']} onValueChange={on} />,
      press('checkbox', 'B'),
      ['a'],
    ],
    ['RadioGroup', (on) => <RadioGroup name="x" options={OPTIONS} defaultValue="a" onValueChange={on} />, press('radio', 'B'), 'a'],
    [
      'SegmentedControl',
      (on) => <SegmentedControl name="x" items={OPTIONS} defaultValue="a" onValueChange={(v) => on(v)} />,
      press('radio', 'B'),
      'a',
    ],
    [
      'ChipGroup',
      (on) => <ChipGroup name="x" type="multiple" items={OPTIONS} defaultValue={['a']} onValueChange={(v) => on(v)} />,
      press('checkbox', 'B'),
      ['a'],
    ],
    ['TagInput', (on) => <TagInput name="x" label="T" defaultValue={['a']} onValueChange={on} />, press('button', 'Remove a'), ['a']],
    ['Stepper', (on) => <Stepper name="x" aria-label="N" defaultValue={2} onValueChange={on} />, press('button', 'Increase'), 2],
    [
      'NumberField',
      (on) => <NumberField name="x" label="N" defaultValue={2} onValueChange={on} />,
      async () => {
        await userEvent.setup().type(screen.getByLabelText('N'), '5');
      },
      2,
    ],
    [
      'TextField',
      (on) => <TextField name="x" label="T" defaultValue="Ada" onValueChange={on} />,
      async () => {
        await userEvent.setup().type(screen.getByLabelText('T'), '!');
      },
      'Ada',
    ],
    [
      'DatePickerField',
      (on) => <DatePickerField name="x" label="D" clearable defaultValue={new Date(2026, 0, 5)} onValueChange={on} />,
      press('button', 'Clear'),
      new Date(2026, 0, 5),
    ],
  ])('%s goes back to its first value, and says so once', async (_, control, change, first) => {
    const onChange = jest.fn();
    await render(control(onChange));
    await reset();
    expect(onChange).not.toHaveBeenCalled();
    await change();
    expect(onChange).toHaveBeenCalled();
    onChange.mockClear();
    await reset();
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(first);
    await reset();
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('goes back to the default as it is now', async () => {
    const field = (first: string) => <TextField name="x" label="T" defaultValue={first} />;
    const { rerender } = await render(field('Ada'));
    await rerender(field('Grace'));
    await reset();
    expect(screen.getByLabelText('T')).toHaveDisplayValue('Grace');
  });

  it('leaves alone what the app controls', async () => {
    const onChange = jest.fn();
    await render(<Controlled onChange={onChange} />);
    await userEvent.setup().type(screen.getByLabelText('T'), 'Ada');
    await press('checkbox', 'C')();
    onChange.mockClear();
    await reset();
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByLabelText('T')).toHaveDisplayValue('Ada');
    expect(screen.getByRole('checkbox', { name: 'C' })).toBeChecked();
  });

  it("does nothing when the app cancels it, or for another form's", async () => {
    await render(<Checkbox name="c" label="C" />);
    await press('checkbox', 'C')();
    await reset({ defaultPrevented: true });
    await reset({ target: {} });
    expect(screen.getByRole('checkbox', { name: 'C' })).toBeChecked();
    await reset();
    expect(screen.getByRole('checkbox', { name: 'C' })).not.toBeChecked();
  });

  it('RadioGroup goes back to nothing selected', async () => {
    await render(<RadioGroup name="x" options={OPTIONS} />);
    await press('radio', 'B')();
    expect(screen.getByRole('radio', { name: 'B' })).toBeChecked();
    await reset();
    expect(screen.getByRole('radio', { name: 'B' })).not.toBeChecked();
  });
});

it("a submit button without a handler isn't drawn as one that can't be pressed", async () => {
  await render(<Button type="submit">Send</Button>);
  expect(screen.getByRole('button', { name: 'Send' })).toBeEnabled();
});

describe('A button of a form', () => {
  it.each<[ButtonProps['type'], ButtonProps['type']]>([
    ['button', 'submit'],
    ['submit', 'button'],
    ['submit', 'reset'],
    ['reset', undefined],
  ])('goes from %s to %s, once a press that changed it is over', async (before, after) => {
    const ref = createRef<{ type?: string }>();
    const button = (type: ButtonProps['type']) => (
      <Button ref={ref as never} type={type}>
        Go
      </Button>
    );
    const { rerender } = await render(button(before));
    // React Native Web has written `button` by itself.
    expect(ref.current?.type ?? 'button').toBe(before);
    await rerender(button(after));
    await act(async () => {
      await new Promise<void>((done) => setTimeout(() => done(), 0));
    });
    expect(ref.current?.type).toBe(after ?? 'button');
  });

  it.each<[string, Partial<ButtonProps>, Partial<ButtonProps>]>([
    ['gets a theme', {}, { theme: { colors: { primary: 'red' } } }],
    ['loses its theme', { theme: { colors: { primary: 'red' } } }, {}],
    ['stops being a link', { href: '/a' }, {}],
  ])('still sends when it %s', async (_, before, after) => {
    const ref = createRef<{ type?: string }>();
    const button = (props: Partial<ButtonProps>) => (
      <Button ref={ref as never} type="submit" {...props}>
        Send
      </Button>
    );
    const { rerender } = await render(button(before));
    await rerender(button(after));
    expect(ref.current?.type).toBe('submit');
  });
});

it('works out nothing for a form without a name', async () => {
  const toSvg = jest.spyOn(signature, 'signatureForForm');
  const signed = [[{ x: 1, y: 2 }]];
  const { rerender } = await render(<SignaturePad value={signed} />);
  expect(toSvg).not.toHaveBeenCalled();
  await rerender(<SignaturePad value={signed} name="sign" />);
  expect(toSvg).toHaveBeenCalled();
});
