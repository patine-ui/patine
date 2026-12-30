import { render, screen } from '@testing-library/react-native';

import { useHydrated } from '@/core/hooks/useHydrated';
import { getFirstDayOfWeek } from '@/core/utils/date.utils';
import { DatePickerField } from '@/pickers/date/DatePickerField';
import { Calendar } from './Calendar';
import { ExpandableCalendar } from './ExpandableCalendar';
import { WeekStrip } from './WeekStrip';

jest.mock('@/core/hooks/useHydrated', () => ({ useHydrated: jest.fn(() => true) }));
const drawn = (hydrated: boolean) => jest.mocked(useHydrated).mockReturnValue(hydrated);

// A German device. In a file of its own: the library keeps the formatters it has made.
const { DateTimeFormat } = Intl;
beforeAll(() => {
  jest
    .spyOn(Intl, 'DateTimeFormat')
    .mockImplementation(
      ((locale?: string, options?: Intl.DateTimeFormatOptions) =>
        new DateTimeFormat(locale ?? 'de-DE', options)) as typeof Intl.DateTimeFormat
    );
});
afterAll(() => jest.restoreAllMocks());
beforeEach(() => drawn(true));

const SUNDAY = new Date(2026, 9, 4);
const names = () =>
  screen.getAllByText(/^(Mon?|Die?|Mit?|Don?|Fre?|Sam?|Son?|Mon|Tue|Wed|Thu|Fri|Sat|Sun)\.?$/).map((name) => name.props.children);
const GERMAN = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
const ENGLISH = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
/** The days read out, in the order they are drawn. */
const days = () => screen.getAllByLabelText(/, .*2026$/).map((cell) => cell.props['aria-label'] ?? cell.props.accessibilityLabel);

it('has the week of the device’s language, and a given locale’s before it', () => {
  expect(getFirstDayOfWeek()).toBe(1);
  expect(getFirstDayOfWeek('en-US')).toBe(0);
  expect(getFirstDayOfWeek('ar-EG')).toBe(6);
});

describe.each([
  ['Calendar', Calendar, { initialMonth: SUNDAY }],
  ['WeekStrip', WeekStrip, { initialWeek: SUNDAY }],
  ['ExpandableCalendar', ExpandableCalendar, { initialDate: SUNDAY }],
] as const)('%s', (_, Component, props) => {
  it('starts the week where its names come from', async () => {
    await render(<Component {...props} />);
    expect(names()).toEqual(GERMAN);
    expect(days()[0]).toMatch(/^Montag, 28\. September/);
  });

  it('starts it where it is told to', async () => {
    const { rerender } = await render(<Component {...props} firstDayOfWeek={0} />);
    expect(names()).toEqual(['So', ...GERMAN.slice(0, 6)]);
    await rerender(<Component {...props} locale="en-US" />);
    expect(names()).toEqual(ENGLISH);
  });

  it('draws first what a server drew, which knows no device, and then the device’s', async () => {
    drawn(false);
    const { rerender } = await render(<Component {...props} />);
    expect(names()).toEqual(ENGLISH);
    expect(days()).toContain('Sunday, October 4, 2026');
    drawn(true);
    await rerender(<Component {...props} style={{}} />);
    expect(names()).toEqual(GERMAN);
    expect(days()[0]).toMatch(/^Montag, 28\. September/);
    expect(days()).toContain('Sonntag, 4. Oktober 2026');
  });
});

it('writes a date field’s day the same way', async () => {
  drawn(false);
  const { rerender } = await render(<DatePickerField label="Tag" value={SUNDAY} />);
  expect(screen.getByText('Oct 4, 2026')).toBeTruthy();
  drawn(true);
  await rerender(<DatePickerField label="Tag " value={SUNDAY} />);
  expect(screen.getByText('04.10.2026')).toBeTruthy();
});
