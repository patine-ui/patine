import type { ReactNode } from 'react';

import { renderToString } from 'react-dom/server';

import { Button } from '@/actions/button/Button';
import { PatineProvider } from '@/core/theme/ThemeProvider';
import { ColorPickerField } from '@/pickers/color/ColorPickerField';
import { CountryPicker } from '@/pickers/country/CountryPicker';
import { PhoneField } from '@/pickers/country/PhoneField';
import { DatePickerField } from '@/pickers/date/DatePickerField';
import { DateTimePickerField } from '@/pickers/datetime/DateTimePickerField';
import { DurationPickerField } from '@/pickers/duration/DurationPickerField';
import { EmojiPickerField } from '@/pickers/emoji/EmojiPickerField';
import { LanguagePicker } from '@/pickers/language/LanguagePicker';
import { MonthPickerField } from '@/pickers/month/MonthPickerField';
import { TimePickerField } from '@/pickers/time/TimePickerField';
import { TimeRangePickerField } from '@/pickers/time/TimeRangePickerField';
import { TimeZonePicker } from '@/pickers/timezone/TimeZonePicker';
import { WheelPickerField } from '@/pickers/wheel/WheelPickerField';
import { Checkbox } from './checkbox/Checkbox';
import { CheckboxGroup } from './checkbox/CheckboxGroup';
import { Combobox } from './combobox/Combobox';
import { NumberField } from './field/NumberField';
import { Stepper } from './field/Stepper';
import { InputOTP } from './otp/InputOTP';
import { RadioGroup } from './radio/RadioGroup';
import { Rating } from './rating/Rating';
import { ChipGroup } from './segmented/ChipGroup';
import { SegmentedControl } from './segmented/SegmentedControl';
import { Select } from './select/Select';
import { SignaturePad } from './signature/SignaturePad';
import { Slider } from './slider/Slider';
import { Switch } from './switch/Switch';
import { TagInput } from './tags/TagInput';
import { SearchField } from './textfield/SearchField';
import { TextArea } from './textfield/TextArea';
import { TextField } from './textfield/TextField';

const OPTIONS = [
  { value: 'a', label: 'A' },
  { value: 'b', label: 'B' },
  { value: 'c', label: 'C' },
];
/** These lists disable an item, not the whole. */
const able = ({ disabled }: { disabled?: boolean }) =>
  OPTIONS.map((one) => ({
    ...one,
    disabled,
  }));
const BOTH: [number, number] = [20, 80];
const DAY = new Date(2026, 0, 5, 9, 5, 7);
const LATER = new Date(2026, 0, 8, 17, 30, 0);

const attr = (tag: string, name: string) => tag.match(new RegExp(` ${name}="([^"]*)"`))?.[1];
const inputs = (html: string) => html.match(/<(input|textarea)\b[^>]*>[^<]*/g) ?? [];
const named = (html: string) => inputs(html).filter((tag) => attr(tag, 'name') !== undefined);

/** What a browser sends from this HTML, before any script runs. */
const sent = (node: ReactNode) =>
  named(renderToString(node))
    .filter((tag) => !/ disabled=/.test(tag) && !(/type="checkbox"/.test(tag) && !/ checked=/.test(tag)))
    .map((tag) => (tag.startsWith('<textarea') ? tag.slice(tag.indexOf('>') + 1) : (attr(tag, 'value') ?? '')));

type Props = { name?: string; required?: boolean; disabled?: boolean };
type Case = [string, (props: Props) => ReactNode, string[], { empty?: (props: Props) => ReactNode; none?: string[] }?];

/** Each control with a value, what a form gets, and the control empty with what it gets then. */
const CASES: Case[] = [
  ['Checkbox', (p) => <Checkbox label="A" defaultChecked {...p} />, ['on'], { empty: (p) => <Checkbox label="A" {...p} />, none: [] }],
  ['Checkbox with a value', (p) => <Checkbox label="A" value="yes" defaultChecked {...p} />, ['yes']],
  ['Switch', (p) => <Switch label="A" defaultChecked {...p} />, ['on'], { empty: (p) => <Switch label="A" {...p} />, none: [] }],
  [
    'CheckboxGroup',
    (p) => <CheckboxGroup options={OPTIONS} defaultValue={['a', 'c']} {...p} />,
    ['a', 'c'],
    { empty: (p) => <CheckboxGroup options={OPTIONS} {...p} />, none: [] },
  ],
  [
    'RadioGroup',
    (p) => <RadioGroup options={OPTIONS} defaultValue="b" {...p} />,
    ['b'],
    { empty: (p) => <RadioGroup options={OPTIONS} {...p} />, none: [] },
  ],
  ['TextField', (p) => <TextField label="A" defaultValue="Ada" {...p} />, ['Ada'], { empty: (p) => <TextField {...p} />, none: [''] }],
  ['TextArea', (p) => <TextArea label="A" defaultValue="Ada" {...p} />, ['Ada'], { empty: (p) => <TextArea {...p} />, none: [''] }],
  ['InputOTP', (p) => <InputOTP defaultValue="123456" {...p} />, ['123456'], { empty: (p) => <InputOTP {...p} />, none: [''] }],
  [
    'NumberField',
    (p) => <NumberField label="A" defaultValue={1200} formatValue={(n) => `$${n}`} {...p} />,
    ['1200'],
    { empty: (p) => <NumberField {...p} />, none: [''] },
  ],
  [
    'PhoneField',
    (p) => <PhoneField defaultCountry="US" defaultValue="+12025550123" {...p} />,
    ['+12025550123'],
    { empty: (p) => <PhoneField defaultCountry="US" {...p} />, none: [''] },
  ],
  [
    'Combobox',
    (p) => <Combobox options={OPTIONS} defaultValue="b" {...p} />,
    ['b'],
    { empty: (p) => <Combobox options={OPTIONS} {...p} />, none: [''] },
  ],
  ['TagInput', (p) => <TagInput defaultValue={['x', 'y']} {...p} />, ['x', 'y'], { empty: (p) => <TagInput {...p} />, none: [] }],
  ['Rating', (p) => <Rating defaultValue={3} {...p} />, ['3'], { empty: (p) => <Rating {...p} />, none: [''] }],
  [
    'SegmentedControl',
    (p) => <SegmentedControl items={able(p)} defaultValue="b" {...p} />,
    ['b'],
    { empty: (p) => <SegmentedControl items={able(p)} {...p} />, none: [] },
  ],
  [
    'ChipGroup of several',
    (p) => <ChipGroup type="multiple" items={able(p)} defaultValue={['a', 'b']} {...p} />,
    ['a', 'b'],
    { empty: (p) => <ChipGroup type="multiple" items={able(p)} {...p} />, none: [] },
  ],
  [
    'Select',
    (p) => <Select options={OPTIONS} defaultValue="b" {...p} />,
    ['b'],
    { empty: (p) => <Select options={OPTIONS} {...p} />, none: [''] },
  ],
  [
    'Select of several',
    (p) => <Select options={OPTIONS} multiple defaultValue={['a', 'c']} {...p} />,
    ['a', 'c'],
    { empty: (p) => <Select options={OPTIONS} multiple {...p} />, none: [] },
  ],
  ['CountryPicker', (p) => <CountryPicker defaultValue="IL" {...p} />, ['IL'], { empty: (p) => <CountryPicker {...p} />, none: [''] }],
  ['LanguagePicker', (p) => <LanguagePicker defaultValue="he" {...p} />, ['he'], { empty: (p) => <LanguagePicker {...p} />, none: [''] }],
  [
    'TimeZonePicker',
    (p) => <TimeZonePicker defaultValue="Asia/Jerusalem" {...p} />,
    ['Asia/Jerusalem'],
    { empty: (p) => <TimeZonePicker {...p} />, none: [''] },
  ],
  [
    'DatePickerField',
    (p) => <DatePickerField defaultValue={DAY} {...p} />,
    ['2026-01-05'],
    { empty: (p) => <DatePickerField {...p} />, none: [''] },
  ],
  [
    'DatePickerField of a range',
    (p) => <DatePickerField mode="range" defaultValue={{ start: DAY, end: LATER }} {...p} />,
    ['2026-01-05/2026-01-08'],
    { empty: (p) => <DatePickerField mode="range" {...p} />, none: [''] },
  ],
  [
    'DatePickerField of several',
    (p) => <DatePickerField mode="multiple" defaultValue={[DAY, LATER]} {...p} />,
    ['2026-01-05', '2026-01-08'],
    { empty: (p) => <DatePickerField mode="multiple" {...p} />, none: [] },
  ],
  [
    'TimePickerField',
    (p) => <TimePickerField defaultValue={DAY} {...p} />,
    ['09:05'],
    { empty: (p) => <TimePickerField {...p} />, none: [''] },
  ],
  ['TimePickerField with seconds', (p) => <TimePickerField defaultValue={DAY} showSeconds {...p} />, ['09:05:07']],
  [
    'TimeRangePickerField',
    (p) => <TimeRangePickerField defaultValue={{ start: DAY, end: LATER }} {...p} />,
    ['09:05/17:30'],
    { empty: (p) => <TimeRangePickerField {...p} />, none: [''] },
  ],
  [
    'DateTimePickerField',
    (p) => <DateTimePickerField defaultValue={DAY} {...p} />,
    ['2026-01-05T09:05'],
    { empty: (p) => <DateTimePickerField {...p} />, none: [''] },
  ],
  [
    'DurationPickerField',
    (p) => <DurationPickerField defaultValue={5400} {...p} />,
    ['5400'],
    { empty: (p) => <DurationPickerField {...p} />, none: [''] },
  ],
  [
    'MonthPickerField',
    (p) => <MonthPickerField defaultValue={DAY} {...p} />,
    ['2026-01'],
    { empty: (p) => <MonthPickerField {...p} />, none: [''] },
  ],
  [
    'ColorPickerField',
    (p) => <ColorPickerField defaultValue="#0af" {...p} />,
    ['#00AAFF'],
    { empty: (p) => <ColorPickerField {...p} />, none: [''] },
  ],
  [
    'EmojiPickerField',
    (p) => <EmojiPickerField defaultValue="🙂" {...p} />,
    ['🙂'],
    { empty: (p) => <EmojiPickerField {...p} />, none: [''] },
  ],
  [
    'WheelPickerField',
    (p) => <WheelPickerField items={OPTIONS} defaultValue="b" {...p} />,
    ['b'],
    { empty: (p) => <WheelPickerField items={OPTIONS} {...p} />, none: [''] },
  ],
  [
    'SignaturePad',
    (p) => (
      <SignaturePad
        defaultValue={[
          [
            { x: 1, y: 2 },
            { x: 9, y: 8 },
          ],
        ]}
        {...p}
      />
    ),
    [expect.stringMatching(/^&lt;svg /)],
    { empty: (p) => <SignaturePad {...p} />, none: [''] },
  ],
];

/** Always with a value, so never `required`. */
const FULL: [string, (props: Omit<Props, 'required'>) => ReactNode, string[]][] = [
  ['Slider', (p) => <Slider defaultValue={30} aria-label="A" {...p} />, ['30']],
  ['RangeSlider', (p) => <Slider range defaultValue={BOTH} aria-label="A" {...p} />, ['20/80']],
  ['Stepper', (p) => <Stepper defaultValue={2} aria-label="A" {...p} />, ['2']],
  ['SearchField', (p) => <SearchField defaultValue="tea" {...p} />, ['tea']],
];

describe("What a form gets from a server's HTML", () => {
  it.each([...CASES, ...FULL])('%s: its value, and nothing when disabled', (_, control, value) => {
    expect(sent(control({ name: 'it' }))).toEqual(value);
    expect(sent(control({ name: 'it', disabled: true }))).toEqual([]);
  });

  it.each([...CASES, ...FULL])('%s: has no input of the form without a name', (_, control) => {
    const html = renderToString(control({}));
    expect(named(html)).toEqual([]);
    expect(html).not.toMatch(/type="hidden"/);
  });

  it.each(CASES.flatMap(([name, , , more]) => (more?.empty ? [[name, more.empty, more.none] as const] : [])))(
    '%s, empty and required: the browser stops the form, and the control says so once',
    (_, control, none) => {
      expect(sent(control?.({ name: 'it' }))).toEqual(none);
      const html = renderToString(control?.({ name: 'it', required: true }));
      const needed = inputs(html).filter((tag) => / required=/.test(tag));
      expect(needed).toHaveLength(1);
      expect(needed[0]).not.toMatch(/type="hidden"| readonly=/i);
      // It's the control itself, or an input behind it that neither Tab nor a screen reader meets.
      if (!/ aria-required="true"/.test(needed[0] ?? '')) expect(needed[0]).toMatch(/aria-hidden="true".* tabindex="-1"/i);
    }
  );
});

describe('A read-only control', () => {
  it.each([
    ['TextField', <TextField key="t" name="it" required readOnly />],
    ['NumberField', <NumberField key="n" name="it" required readOnly />],
    ['Combobox', <Combobox key="c" name="it" options={OPTIONS} required readOnly />],
    ['TagInput', <TagInput key="g" name="it" required readOnly />],
    ['Rating', <Rating key="r" name="it" required readOnly />],
  ])('%s never stops the form', (_, control) => {
    const needed = inputs(renderToString(control)).filter((tag) => / required=/.test(tag));
    for (const tag of needed) expect(tag).toMatch(/ readonly=/i);
  });
});

describe("Words that stay out of a server's HTML", () => {
  it('a password is in its own input and no other', () => {
    const html = renderToString(<TextField label="Password" name="password" secureTextEntry defaultValue="s3cret" />);
    expect(html.match(/s3cret/g)).toHaveLength(1);
    expect(named(html)).toEqual([expect.stringMatching(/type="password"/)]);
  });

  it('digits are plain in every language', () => {
    const ar = (control: ReactNode) => <PatineProvider dir="rtl">{control}</PatineProvider>;
    expect(sent(ar(<DatePickerField name="d" locale="ar-EG" defaultValue={DAY} />))).toEqual(['2026-01-05']);
    expect(sent(ar(<TimePickerField name="t" locale="ar-EG" defaultValue={DAY} />))).toEqual(['09:05']);
  });
});

describe('A date that can be typed', () => {
  it("is a named combobox in a server's HTML, with its text out of what a form sends", () => {
    const html = renderToString(<DatePickerField label="Due" name="due" locale="en-US" defaultValue={DAY} />);
    const box = inputs(html).find((tag) => attr(tag, 'role') === 'combobox') ?? '';
    expect(attr(box, 'aria-label')).toBe('Due');
    expect(attr(box, 'value')).toBe('Jan 5, 2026');
    expect(attr(box, 'name')).toBeUndefined();
    expect(html).toContain(`<label for="${attr(box, 'id')}"`);
    expect(html).toMatch(/<button[^>]* aria-label="Open calendar, Due"/);
    expect(html.match(/aria-label="Due"/g)).toHaveLength(1);
  });

  it('is one button, and no input, with typeable off', () => {
    const html = renderToString(<DatePickerField label="Due" locale="en-US" typeable={false} />);
    expect(inputs(html)).toEqual([]);
    expect(html).not.toContain('combobox');
  });
});

describe('Button type', () => {
  it('leaves a plain one a button', () => {
    expect(renderToString(<Button>Save</Button>)).toMatch(/<button[^>]* type="button"/);
  });
});
