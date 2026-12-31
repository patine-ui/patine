import { DEFAULT_LABELS } from '@/core/theme/labels.constants';
import { formatDate, toDateKey } from '@/core/utils/date.utils';
import type { TypedRules } from './date.types';
import {
  followTyping,
  getDatePattern,
  getPatternRest,
  isInPattern,
  isPatternRtl,
  readDate,
  readTyped,
  splitRange,
  typeDate,
  writeDate,
} from './typed.utils';

const NOW = new Date(2026, 11, 30);
const DAY = new Date(2027, 0, 8);
const LOCALES = [
  ...['en-US', 'en-GB', 'de-DE', 'ja-JP', 'ar-EG', 'he-IL', 'fa-IR', 'ko-KR', 'hu-HU', 'cs-CZ', 'hr-HR', 'th-TH', 'hi-IN', 'fr-CA'],
  ...['bg-BG', 'ru-RU', 'pl-PL', 'zh-CN', 'uk-UA', 'tr-TR'],
];

/** The text as its characters are typed one after another. */
const type = (keys: string, locale: string, from = '') => [...keys].reduce((text, key) => typeDate(text, text + key, locale), from);
const read = (text: string, locale: string, limits = {}) => {
  const day = readDate(text, locale, { now: NOW, ...limits });
  return day.state === 'date' ? toDateKey(day.date) : day.state;
};

describe('typeDate', () => {
  it.each([
    ['01082027', 'en-US', '01/08/2027'],
    ['1/8/2027', 'en-US', '01/08/2027'],
    ['01', 'en-US', '01/'],
    ['01//0', 'en-US', '01/0'],
    ['8', 'en-US', '08/'],
    ['4', 'de-DE', '04.'],
    ['08012027', 'cs-CZ', '08. 01. 2027'],
    ['20270108', 'ja-JP', '2027/01/08'],
    ['08012027', 'ar-EG', '٠٨\u200f/٠١\u200f/٢٠٢٧'],
    ['٠٨٠١٢٠٢٧', 'ar-EG', '٠٨\u200f/٠١\u200f/٢٠٢٧'],
    ['۰۸۰۱۲۰۲۷', 'en-US', '08/01/2027'],
  ])('%s in %s is %s', (keys, locale, text) => expect(type(keys, locale)).toBe(text));

  it('takes the whole separator back with one backspace', () => {
    expect(typeDate('08. ', '08.', 'cs-CZ')).toBe('08');
    expect(typeDate('01/', '01', 'en-US')).toBe('01');
    expect(type('0', 'en-US', '01')).toBe('01/0');
  });

  it('leaves an edit in the middle, a paste and a finished date as they are', () => {
    expect(typeDate('01/08/2027', '01/18/2027', 'en-US')).toBe('01/18/2027');
    expect(typeDate('', '2027-01-08', 'en-US')).toBe('2027-01-08');
    expect(typeDate('01/08/2027', '01/08/20279', 'en-US')).toBe('01/08/2027');
    expect(type('Jan 8', 'en-US')).toBe('Jan 8');
  });

  it('starts another date when a digit is added to one that is untouched', () => {
    expect(typeDate('01/14/2027', '01/14/20273', 'en-US', true)).toBe('03/');
    expect(typeDate('01/14/2027', '101/14/2027', 'en-US', true)).toBe('1');
    expect(typeDate('٠٨\u200f/٠١\u200f/٢٠٢٧', '٠٨\u200f/٠١\u200f/٢٠٢٧1', 'ar-EG', true)).toBe('١');
    expect(typeDate('01/14/2027', '01/14/20273', 'en-US')).toBe('01/14/2027');
    expect(typeDate('01/14/2027', '01/14/202', 'en-US', true)).toBe('01/14/202');
  });

  it('starts over when a digit takes the place of a selected date', () => {
    expect(typeDate('01/08/2027', '8', 'en-US')).toBe('08/');
  });
});

describe('readDate', () => {
  it.each(LOCALES)('reads what %s writes, ISO, and the date in words', (locale) => {
    expect(read(writeDate(DAY, locale), locale)).toBe('2027-01-08');
    expect(read(type(writeDate(DAY, locale), locale), locale)).toBe('2027-01-08');
    expect(read('2027-01-08', locale)).toBe('2027-01-08');
    for (const dateStyle of ['medium', 'long'] as const) expect(read(formatDate(DAY, locale, { dateStyle }), locale)).toBe('2027-01-08');
  });

  it.each([
    ['02/30/2027', 'invalid'],
    ['13/01/2027', 'invalid'],
    ['02/29/2028', '2028-02-29'],
    ['01/08', 'partial'],
    ['01/08/202', 'partial'],
    ['', 'empty'],
    ['01082027', '2027-01-08'],
    ['2027-01-08T10:00:00Z', '2027-01-08'],
    ['January 8, 2027', '2027-01-08'],
    ['Jan 8, 2027 – Jan 9, 2027', 'partial'],
    ['8 Foo 2027', 'partial'],
  ])('"%s" is %s', (text, day) => expect(read(text, 'en-US')).toBe(day));

  it.each([
    ['mar, 5 oct 2027', 'es-ES', '2027-10-05'],
    ['martes, 5 de octubre de 2027', 'es-ES', '2027-10-05'],
    ['mar 5 oct 2027', 'es-ES', '2027-10-05'],
    ['5 mar 2027', 'es-ES', '2027-03-05'],
    ['mar, 2 mar 2027', 'es-ES', '2027-03-02'],
    ['mar. 5 oct. 2027', 'fr-FR', '2027-10-05'],
    ['mar 5 ott 2027', 'it-IT', '2027-10-05'],
    ['mar, 5 oct 2027', 'en-US', 'partial'],
    ['5 ene oct 2027', 'es-ES', 'partial'],
  ])('"%s" in %s is %s: a weekday is no month', (text, locale, day) => expect(read(text, locale)).toBe(day));

  it.each(LOCALES)('reads a date with its weekday in %s', (locale) => {
    for (const month of [0, 2, 4, 9, 10]) {
      const day = new Date(2027, month, 5);
      for (const width of ['long', 'short'] as const) {
        const text = formatDate(day, locale, { weekday: width, day: 'numeric', month: width, year: 'numeric' });
        expect(`${text}: ${read(text, locale)}`).toBe(`${text}: ${toDateKey(day)}`);
      }
    }
  });

  it('is no date in the years of a Persian, a Thai or a Saudi calendar, and only there', () => {
    expect(read('1405/10/11', 'fa-IR')).toBe('invalid');
    expect(read('۱۴۰۵/۱۰/۱۱', 'fa')).toBe('invalid');
    expect(read('08/01/2570', 'th-TH')).toBe('invalid');
    for (const locale of ['ar-SA', 'ar-Arab-SA', 'ar_SA', 'ar-SA-u-nu-latn']) expect(read('22/07/1448', locale)).toBe('invalid');
    expect(read('٢٢/٠٧/١٥٠٠', 'ar-SA')).toBe('invalid');
    expect(read('22/07/2026', 'ar-SA')).toBe('2026-07-22');
    expect(read('22/07/1448', 'ar-EG')).toBe('1448-07-22');
    expect(read('08/01/1405', 'en-GB')).toBe('1405-01-08');
    expect(read('08/01/1405', 'th-TH')).toBe('1405-01-08');
    expect(read('01/08/2570', 'en-US')).toBe('2570-01-08');
  });

  it('puts a year of two digits in the century that fits', () => {
    expect(read('01/08/27', 'en-US')).toBe('2027-01-08');
    expect(read('01/08/85', 'en-US')).toBe('1985-01-08');
    expect(read('01/08/27', 'en-US', { maxDate: NOW })).toBe('1927-01-08');
    expect(read('01/08/60', 'en-US', { minDate: NOW, maxDate: new Date(2070, 0, 1) })).toBe('2060-01-08');
    expect(readDate('01/08/27', 'en-US', { now: NOW })).toMatchObject({ short: true });
  });

  it('is Gregorian where the locale has another calendar', () => {
    expect(writeDate(DAY, 'th-TH')).toBe('08/01/2027');
    expect(writeDate(DAY, 'fa-IR')).toBe('۲۰۲۷/۰۱/۰۸');
  });
});

describe('splitRange', () => {
  it.each([
    '1/14/2027 - 1/22/2027',
    '01/14/2027–01/22/2027',
    'Jan 14, 2027 – Jan 22, 2027',
    '2027-01-14/2027-01-22',
    '1/14/2027 to 1/22/2027',
  ])('%s', (text) => expect(splitRange(text, 'en-US')).toEqual(['01/14/2027', '01/22/2027']));
  it.each(['01/14/2027', '2027-01-14', 'Jan 14, 2027', '1/14 - 1/22'])('%s is not a range', (text) =>
    expect(splitRange(text, 'en-US')).toBeNull()
  );
});

describe('getPatternRest', () => {
  const { pattern } = DEFAULT_LABELS.dateField;
  it('is what is still to be typed', () => {
    expect(getPatternRest('', pattern, 'en-US')).toBe('MM/DD/YYYY');
    expect(getPatternRest('01/0', pattern, 'en-US')).toBe('D/YYYY');
    expect(getPatternRest('01/08/2027', pattern, 'en-US')).toBe('');
    expect(getPatternRest(type('08', 'ar-EG'), pattern, 'ar-EG')).toBe('MM\u200f/YYYY');
  });
  it('is nothing after a text in another form', () => {
    expect(getPatternRest('1/', pattern, 'en-US')).toBe('');
    expect(getPatternRest('Jan', pattern, 'en-US')).toBe('');
    expect(['0', '01/08/2027', '1/', 'Jan'].map((text) => isInPattern(text, pattern, 'en-US'))).toEqual([true, true, false, false]);
  });
  it('knows which way the digits run', () => {
    expect(isPatternRtl(getDatePattern('ar-EG'))).toBe(true);
    expect(isPatternRtl(getDatePattern('he-IL'))).toBe(false);
  });
});

describe('readTyped', () => {
  const words = DEFAULT_LABELS.dateField;
  const rules: TypedRules = { locale: 'en-US', range: false, minDate: new Date(2027, 0, 5, 18), maxDate: new Date(2027, 2, 31) };
  const why = (texts: string[], more: Partial<TypedRules> = {}) => readTyped(texts, { ...rules, ...more }, words, NOW).problem;

  it('says why a day cannot be chosen', () => {
    expect(why(['02/30/2027'])).toBe('02/30/2027 isn’t a date');
    expect(why(['01/04/2027'])).toBe('Choose Jan 5, 2027 or later');
    expect(why(['04/14/2027'])).toBe('Choose Mar 31, 2027 or earlier');
    expect(why(['01/10/2027'], { isDateDisabled: (d) => d.getDay() === 0 })).toBe('Jan 10, 2027 isn’t available');
    expect(why(['01/11/2027'], { markedDates: { '2027-01-11': { disabled: true } } })).toBe('Jan 11, 2027 isn’t available');
    expect(why(['01/05/2027'])).toBeUndefined();
  });

  it('holds a range to the rules a press is held to', () => {
    const range = { range: true };
    expect(why(['01/14/2027', '01/12/2027'], range)).toBe('The end is before the start');
    expect(why(['01/14/2027', '01/15/2027'], { ...range, minRangeDays: 3 })).toBe('Those dates aren’t available');
    expect(why(['01/14/2027', '01/25/2027'], { ...range, maxRangeDays: 7 })).toBe('Those dates aren’t available');
    expect(why(['01/14/2027', '01/14/2027'], { ...range, allowSingleDayRange: false })).toBe('Those dates aren’t available');
    expect(why(['01/14/2027', '01/22/2027'], { ...range, isDateDisabled: (d) => d.getDay() === 0 })).toBe('Those dates aren’t available');
    expect(readTyped(['01/14/2027', '01/2'], { ...rules, range: true }, words, NOW)).toMatchObject({
      state: 'partial',
      value: { start: new Date(2027, 0, 14), end: null },
    });
  });
});

describe('followTyping', () => {
  const after = ({ length }: string) => ({
    start: length,
    end: length,
  });
  it.each([
    ['a key at the end', '1', '1', after('1'), '15', 2, '15', 2],
    ['a key the phone put at 0, after a text we wrote', '1', '101/14/2027', after('1'), '51', 1, '15', 2],
    ['a key over the whole date', '01/14/2027', undefined, { start: 0, end: 10 }, '1', 1, '1', 1],
    ['a key at 0 of a date that should have been selected', '01/14/2027', undefined, { start: 0, end: 10 }, '101/14/2027', 1, '1', 1],
    ['a key before our separator was drawn', '02/', '02', after('02/'), '021', 3, '02/1', 4],
    ['a key before our text took the place of the old date', '1', '101/14/2027', after('1'), '1501/14/2027', 2, '15', 2],
    ['a key where the user put the caret', '01/1/2027', '01/1/2027', { start: 4, end: 4 }, '01/14/2027', 5, '01/14/2027', 5],
    ['a delete', '01/1', '01/1', after('01/1'), '01/', 3, '01/', 3],
    ['a delete in the middle', '01/14/2027', '01/14/2027', { start: 5, end: 5 }, '01/1/2027', 4, '01/1/2027', 4],
    ['a paste', '01/', '01', after('01/'), '2027-01-14', 10, '2027-01-14', 10],
  ])('reads %s', (_, text, native, caret, next, at, typed, stands) =>
    expect(followTyping(text, native, caret, next, at)).toEqual({ text: typed, caret: stands })
  );
});
