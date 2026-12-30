import type { ReactElement } from 'react';

import { fireEvent, render, screen } from '@testing-library/react-native';

import { formatDate, getMonthNames } from '@/core/utils/date.utils';
import { Calendar } from '@/pickers/calendar/Calendar';
import { ExpandableCalendar } from '@/pickers/calendar/ExpandableCalendar';
import { WeekStrip } from '@/pickers/calendar/WeekStrip';
import { DatePickerField } from '@/pickers/date/DatePickerField';
import { DateWheelPicker } from '@/pickers/date/DateWheelPicker';
import { DateTimePicker } from '@/pickers/datetime/DateTimePicker';
import { MonthPicker } from '@/pickers/month/MonthPicker';
import { TimePicker } from '@/pickers/time/TimePicker';
import { TimeRangePicker } from '@/pickers/time/TimeRangePicker';
import { buildTimeZoneOptions } from '@/pickers/timezone/timezone.utils';
import { canExtend, matchLabel } from '@/pickers/wheel/typeToSelect';
import { isNumericWheel } from '@/pickers/wheel/wheel.utils';

const DAY = new Date(2026, 9, 14, 21, 35, 48);
const NIGHT = { start: DAY, end: new Date(2026, 9, 15, 6, 5) };

const KINDS = [
  ['Latin', /[0-9]/],
  ['Arabic', /[٠-٩]/],
  ['Persian', /[۰-۹]/],
] as const;

/** Every string a drawn tree shows or says. */
const wordsOf = (node: unknown): string[] => {
  if (typeof node === 'string') return [node];
  if (Array.isArray(node)) return node.flatMap(wordsOf);
  if (!node || typeof node !== 'object') return [];
  const { props, children } = node as { props: Record<string, unknown>; children: unknown };
  const said = [props['aria-label'], props.accessibilityLabel, props.value, (props.accessibilityValue as { text?: string })?.text];
  return [...said.filter((word) => typeof word === 'string'), ...wordsOf(children)];
};
const kinds = (words = wordsOf(screen.toJSON()).join(' ')) => {
  return KINDS.filter(([, digits]) => digits.test(words)).map(([name]) => name);
};

const PIECES: [string, (locale: string) => ReactElement][] = [
  ['Calendar', (locale) => <Calendar value={DAY} locale={locale} />],
  ['WeekStrip', (locale) => <WeekStrip value={DAY} locale={locale} />],
  ['ExpandableCalendar', (locale) => <ExpandableCalendar value={DAY} defaultExpanded locale={locale} />],
  ['DatePickerField', (locale) => <DatePickerField label="Day" value={DAY} locale={locale} />],
  ['DateWheelPicker', (locale) => <DateWheelPicker value={DAY} locale={locale} />],
  ['DateWheelPicker in numbers', (locale) => <DateWheelPicker value={DAY} monthFormat="numeric" locale={locale} />],
  ['MonthPicker', (locale) => <MonthPicker value={DAY} display="wheel" locale={locale} />],
  ['MonthPicker as a grid', (locale) => <MonthPicker value={DAY} display="grid" locale={locale} />],
  ['TimePicker', (locale) => <TimePicker value={DAY} display="wheel" showSeconds locale={locale} />],
  ['TimePicker as columns', (locale) => <TimePicker value={DAY} display="list" locale={locale} />],
  ['TimePicker as a dial', (locale) => <TimePicker value={DAY} display="dial" locale={locale} />],
  ['TimePicker to type in', (locale) => <TimePicker value={DAY} display="input" locale={locale} />],
  ['TimeRangePicker', (locale) => <TimeRangePicker value={NIGHT} locale={locale} />],
  ['DateTimePicker', (locale) => <DateTimePicker value={DAY} display="calendar" locale={locale} />],
  ['DateTimePicker as wheels', (locale) => <DateTimePicker value={DAY} display="wheel" locale={locale} />],
];

describe.each([
  ['ar-EG', 'Arabic'],
  ['ar-AE', 'Latin'],
  ['fa-IR', 'Persian'],
  ['de-DE', 'Latin'],
])('in %s every digit is %s', (locale, kind) => {
  it.each(PIECES)('in %s', async (_, piece) => {
    await render(piece(locale));
    expect(kinds()).toEqual([kind]);
  });

  it('in the months and the years a calendar jumps by', async () => {
    await render(<Calendar value={DAY} locale={locale} />);
    for (const _ of ['months', 'years']) {
      const [title] = screen.getAllByRole('button');
      await fireEvent.press(title as never);
      expect(kinds()).toEqual([kind]);
    }
  });

  it('in the time zones, found by Latin ones too', () => {
    const [zone] = buildTimeZoneOptions({ timeZones: ['Asia/Kolkata'], preferred: [], locale, date: DAY });
    expect(kinds(zone?.description)).toEqual([kind]);
    expect(zone?.keywords).toContain('GMT+5:30');
  });
});

it('types a time in either kind, and hands over the same one', async () => {
  const onValueChange = jest.fn();
  await render(<TimePicker value={DAY} display="input" locale="fa-IR" onValueChange={onValueChange} testID="time" />);
  for (const text of ['7', '۷']) {
    await fireEvent.changeText(screen.getByTestId('time-hour'), text);
    expect(screen.getByTestId('time-hour').props.value).toBe('۷');
    expect(onValueChange.mock.lastCall[0].getHours()).toBe(7);
  }
});

it('finds a wheel’s row by either kind', () => {
  const items = ['٠٥', '١٥', '٣٠'].map((label) => ({ label }));
  expect(isNumericWheel(items)).toBe(true);
  expect(['5', '٥', '1', '30'].map((typed) => matchLabel(items, typed, true))).toEqual([0, 0, 1, 2]);
  expect(canExtend(items, '3')).toBe(true);
});

describe('days and years are Gregorian, as the grid is', () => {
  it.each([
    ['fa-IR', 'اکتبر ۲۰۲۶', '۱۴ اکتبر ۲۰۲۶', '۲۰۲۶'],
    ['th-TH', 'ตุลาคม 2026', '14 ต.ค. 2026', '2026'],
    ['ar-SA', 'أكتوبر ٢٠٢٦', '١٤‏/١٠‏/٢٠٢٦', '٢٠٢٦'],
  ])('in %s', async (locale, month, day, year) => {
    await render(<DatePickerField label="Day" value={DAY} locale={locale} />);
    expect(screen.getByText(day)).toBeTruthy();
    await render(<Calendar value={DAY} locale={locale} />);
    expect(screen.getByText(month)).toBeTruthy();
    // The day marked is the day said.
    const marked = screen.getByRole('button', { selected: true });
    expect(marked.props['aria-label'] ?? marked.props.accessibilityLabel).toBe(
      formatDate(DAY, locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    );
    expect(wordsOf(screen.toJSON()).filter((word) => /1405|2569|۱۴۰۵|٢٥٦٩/.test(word))).toEqual([]);
    await fireEvent.press(screen.getAllByRole('button')[0] as never);
    expect(screen.getByText(year)).toBeTruthy();
    expect(screen.getByText(getMonthNames(locale, 'short')[9] ?? '')).toBeTruthy();
  });

  it('unless another calendar is asked for', () => {
    expect(formatDate(DAY, 'fa-IR')).toBe('۱۴ اکتبر ۲۰۲۶');
    expect(formatDate(DAY, 'fa-IR-u-ca-persian')).toBe('۲۲ مهر ۱۴۰۵');
    expect(formatDate(DAY, 'th-TH-u-nu-thai-ca-buddhist', { year: 'numeric' })).toContain('๒๕๖๙');
    expect(formatDate(DAY, 'fa-IR', { calendar: 'persian', year: 'numeric' })).toBe('۱۴۰۵');
  });
});
