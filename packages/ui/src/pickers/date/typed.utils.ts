import type { Locale } from '@/core';
import type { Labels } from '@/core/theme/labels.types';
import { formatDate, getMonthNames, isOutOfRange, isSameDay } from '@/core/utils/date.utils';
import { toLatinDigits, toLocaleDigits } from '@/core/utils/digits.utils';
import { dateFormat } from '@/core/utils/intl.utils';
import { isDayDisabled, nextRange } from '@/pickers/calendar/calendar.utils';
import {
  DATE_PART,
  FALLBACK_DATE_ORDER,
  FIRST_TYPED_YEAR,
  LARGEST_FIRST_DIGIT,
  ORDER_PROBE_DATE,
  PART_DIGITS,
  SHORT_YEAR_AHEAD,
  TYPED_STATE,
} from './date.constants';
import type { DateDraft, DatePart, DatePattern, TypedDay, TypedReading, TypedRules } from './date.types';

const FALLBACK_PATTERN: DatePattern = { order: FALLBACK_DATE_ORDER, separators: ['/', '/'] };

/** The mark a right-to-left locale puts round its separators, which is what turns a date's parts around. */
const RTL_MARK = '\u200f';

/** Anything a date in digits doesn't have, so a month's name. Hermes has no `\p{L}` on every version we run on. */
const LETTERS = /[^\d\s.,/\-–—:'\u061c\u200c-\u200f\u202a-\u202e]/;

/** The rest of an ISO time stamp, after its day. */
const ISO_DAY = /^(\d{4}-\d{2}-\d{2})T.*$/;

const isPart = (type: string): type is DatePart => type in PART_DIGITS;

/**
 * The locale's order and separators for a date in digits. Not `getLocaleDateOrder`, which reads a date with the month's name: Persian
 * writes that one day first and digits year first.
 */
export const getDatePattern = (locale?: Locale): DatePattern => {
  try {
    const parts = dateFormat(locale, { day: '2-digit', month: '2-digit', year: 'numeric' }).formatToParts(ORDER_PROBE_DATE);
    const [first = 0, second = 0, third = 0] = parts.flatMap(({ type }, i) => (isPart(type) ? [i] : []));
    const between = (from: number, to: number) =>
      parts
        .slice(from + 1, to)
        .map(({ value }) => value)
        .join('');
    const order = [first, second, third].map((i) => parts[i]?.type ?? '').filter(isPart);
    const separators: DatePattern['separators'] = [between(first, second), between(second, third)];
    return new Set(order).size === 3 && separators.every(Boolean) ? { order, separators } : FALLBACK_PATTERN;
  } catch {
    return FALLBACK_PATTERN;
  }
};

/** Whether the locale's own digits run right to left, as Arabic's do. A Hebrew date runs left to right inside a right-to-left page. */
export const isPatternRtl = ({ separators }: DatePattern) => separators[0].includes(RTL_MARK);

const joinParts = (parts: string[], { separators }: DatePattern) =>
  parts.map((part, i) => part + (i < parts.length - 1 ? (separators[i] ?? '') : '')).join('');

/** A date as it is typed: 01/08/2027, in the locale's order and digits. */
export const writeDate = (date: Date | null | undefined, locale?: Locale) => {
  if (!date) return '';
  const pattern = getDatePattern(locale);
  const parts = {
    day: date.getDate(),
    month: date.getMonth() + 1,
    year: date.getFullYear(),
  };
  return toLocaleDigits(
    joinParts(
      pattern.order.map((part) => String(parts[part]).padStart(PART_DIGITS[part], '0')),
      pattern
    ),
    locale
  );
};

/** What is still to be typed, in the pattern's letters: after `01/0` it is `D/YYYY`. Nothing once a text has a form of its own. */
export const getPatternRest = (text: string, letters: Record<DatePart, string>, locale?: Locale) => {
  const { order, separators } = getDatePattern(locale);
  // One for each character typed: a letter in some scripts is more than one.
  const places = order.flatMap((part, i) => [...Array<string>(PART_DIGITS[part]).fill(letters[part]), ...(separators[i] ?? '')]);
  const typed = [...toLatinDigits(text)];
  const between = separators.join('');
  const fits = typed.every((char, i) => (/\d/.test(char) ? !between.includes(places[i] ?? between) : char === places[i]));
  return fits && !LETTERS.test(typed.join('')) ? places.slice(typed.length).join('') : '';
};

/**
 * The text after a keystroke. Only a character added at the end is helped along: the separator comes by itself after a whole part, and a
 * digit that can't start one gets its zero. An edit in the middle, a deletion or a paste stays as it was made, so the caret never jumps.
 */
export const typeDate = (before: string, after: string, locale?: Locale): string => {
  const pattern = getDatePattern(locale);
  const next = toLatinDigits(after);
  const last = toLatinDigits(before);
  if (LETTERS.test(next)) return after;
  // One digit in place of a whole selected date starts a new one.
  const replaced = next.length === 1 && !last.startsWith(next) && last.length !== 2;
  const was = replaced ? '' : last;
  if (next.length !== was.length + 1 || !next.startsWith(was)) {
    // A backspace takes the whole separator, though ". " and the Arabic one are two characters.
    const cut = next.length < was.length && was.startsWith(next) && /\D$/.test(was);
    return toLocaleDigits(cut ? next.replace(/\D+$/, '') : next, locale);
  }
  const key = next.slice(-1);
  const parts = was.split(/\D+/).filter(Boolean);
  if (/\D$/.test(was) || !parts.length) parts.push('');
  let at = parts.length - 1;
  const size = (index: number) => PART_DIGITS[pattern.order[index] ?? DATE_PART.year];
  if (/\d/.test(key)) {
    if (parts[at]?.length === size(at)) {
      if (at > 1) return before;
      parts.push('');
      at += 1;
    }
    const part = (parts[at] ?? '') + key;
    const largest = LARGEST_FIRST_DIGIT[pattern.order[at] ?? DATE_PART.year];
    parts[at] = part.length === 1 && Number(key) > largest ? `0${key}` : part;
    if (at < 2 && parts[at]?.length === size(at)) parts.push('');
  } else {
    if (!parts[at] || at > 1) return before;
    if (pattern.order[at] !== DATE_PART.year) parts[at] = (parts[at] ?? '').padStart(2, '0');
    parts.push('');
  }
  return toLocaleDigits(joinParts(parts, pattern), locale);
};

/** Every form of the months' names the locale has, longest first: `January` and `Jan`, and the one some languages use beside a day. */
const getMonthWords = (locale?: Locale) => {
  const besideDay = (width: 'long' | 'short') =>
    Array.from({ length: 12 }, (_, month) => {
      const parts = dateFormat(locale, { day: 'numeric', month: width }).formatToParts(new Date(2021, month, 1));
      return parts.find(({ type }) => type === 'month')?.value ?? '';
    });
  return [getMonthNames(locale, 'long'), getMonthNames(locale, 'short'), besideDay('long'), besideDay('short')]
    .flatMap((names) =>
      names.map((name, month) => ({
        word: toLatinDigits(name).toLowerCase(),
        month: month + 1,
      }))
    )
    .filter(({ word }) => LETTERS.test(word))
    .sort((a, b) => b.word.length - a.word.length);
};

interface ReadOptions {
  minDate?: Date;
  maxDate?: Date;
  now?: Date;
}

/** The century that puts a year of two digits within `minDate` and `maxDate`, the current one first. */
const getFullYear = (year: number, { minDate, maxDate, now = new Date() }: ReadOptions) => {
  const century = Math.floor(now.getFullYear() / 100) * 100;
  const latest = maxDate?.getFullYear() ?? now.getFullYear() + SHORT_YEAR_AHEAD;
  const fits = [century + year, century - 100 + year].find((y) => y <= latest && (!minDate || y >= minDate.getFullYear()));
  return fits ?? century + year;
};

type Parts = Record<DatePart, string>;

/** Not a day, a month and a year. */
const NO_PARTS: Parts = { day: '', month: '', year: '' };

const readNamedParts = (text: string, locale?: Locale): Parts | null => {
  const lower = text.toLowerCase();
  const named = getMonthWords(locale).find(({ word }) => lower.includes(word));
  if (!named) return null;
  const [first = '', second = '', ...more] = lower.replace(named.word, ' ').match(/\d+/g) ?? [];
  if (!second || more.length) return NO_PARTS;
  const [year, day] = first.length === PART_DIGITS.year ? [first, second] : [second, first];
  return {
    day,
    month: String(named.month),
    year,
  };
};

const readNumberParts = (text: string, locale?: Locale): Parts => {
  const { order } = getDatePattern(locale);
  let groups: string[] = text.match(/\d+/g) ?? [];
  const [run = ''] = groups;
  if (groups.length === 1 && run.length === 8) {
    let at = 0;
    groups = order.map((part) => {
      const digits = run.slice(at, at + PART_DIGITS[part]);
      at += PART_DIGITS[part];
      return digits;
    });
  }
  if (groups.length !== 3) return NO_PARTS;
  // 2027-01-08 in any locale: browsers fill a birthday in so.
  const isIso = groups[0]?.length === PART_DIGITS.year;
  const read = isIso && order[0] !== DATE_PART.year ? [DATE_PART.year, DATE_PART.month, DATE_PART.day] : order;
  const partAt = (part: DatePart) => groups[read.indexOf(part)] ?? '';
  return {
    day: partAt('day'),
    month: partAt('month'),
    year: partAt('year'),
  };
};

/**
 * What a text reads as, whether typed, pasted or filled in: the locale's order, `2027-01-08` in any locale, eight digits in a row, or a
 * month by its name. Read from Latin, Arabic or Persian digits alike.
 */
export const readDate = (text: string, locale?: Locale, options: ReadOptions = {}): TypedDay => {
  const plain = toLatinDigits(text).trim().replace(ISO_DAY, '$1');
  if (!plain) return { state: 'empty' };
  const parts = (LETTERS.test(plain) ? readNamedParts(plain, locale) : null) ?? readNumberParts(plain, locale);
  const short = parts.year.length === 2;
  if (!parts.day || !parts.month || (!short && parts.year.length !== PART_DIGITS.year)) return { state: 'partial' };
  const year = short ? getFullYear(Number(parts.year), options) : Number(parts.year);
  const [month, day] = [Number(parts.month) - 1, Number(parts.day)];
  const date = new Date(year, month, day);
  // JavaScript turns Feb 30 into March 2.
  if (year < FIRST_TYPED_YEAR || date.getMonth() !== month || date.getDate() !== day) return { state: 'invalid' };
  return {
    state: 'date',
    date,
    short,
  };
};

/** Both ends of a range pasted as one text, `1/14/2027 - 1/22/2027`, written as they are typed; null when it isn't two dates. */
export const splitRange = (text: string, locale?: Locale, options?: ReadOptions): [string, string] | null => {
  for (const { 0: divider, index } of text.matchAll(/\s*[-–—~/]\s*|\s+\S+\s+/g)) {
    const [start, end] = [text.slice(0, index), text.slice(index + divider.length)].map((half) => readDate(half, locale, options));
    if (start?.state === 'date' && end?.state === 'date') return [writeDate(start.date, locale), writeDate(end.date, locale)];
  }
  return null;
};

/** Why a day can't be chosen, or nothing when it can. */
const getDayProblem = (date: Date, rules: TypedRules, words: Labels['dateField']) => {
  const { minDate, maxDate, locale } = rules;
  const say = (label: string, day: Date) => label.replace('{date}', () => formatDate(day, locale));
  if (minDate && isOutOfRange(date, minDate)) return say(words.before, minDate);
  if (maxDate && isOutOfRange(date, null, maxDate)) return say(words.after, maxDate);
  return isDayDisabled(date, rules) ? say(words.unavailable, date) : undefined;
};

/** What the text, or a range's two, come to under the picker's rules. */
export const readTyped = (texts: readonly string[], rules: TypedRules, words: Labels['dateField'], now?: Date): TypedReading => {
  const { locale, minDate, maxDate, range } = rules;
  const days = (range ? [texts[0] ?? '', texts[1] ?? ''] : [texts[0] ?? '']).map((text) => {
    const day = readDate(text, locale, { minDate, maxDate, now });
    const problem =
      day.state === 'invalid'
        ? words.invalid.replace('{text}', () => text.trim())
        : day.state === 'date'
          ? getDayProblem(day.date, rules, words)
          : undefined;
    return {
      ...day,
      problem,
    };
  });
  const short = days.some((day) => day.state === 'date' && day.short);
  if (days.every(({ state }) => state === 'empty')) return { state: TYPED_STATE.empty };
  const [first, second] = days.map((day) => (day.state === 'date' && !day.problem ? day.date : null));
  const problem = days.find((day) => day.problem)?.problem;
  const is = (state: TypedReading['state'], value?: DateDraft, why?: string): TypedReading => ({
    state,
    value,
    problem: why,
    short,
  });
  const open = range && first ? { start: first, end: null } : undefined;
  if (problem) return is(TYPED_STATE.problem, open, problem);
  if (!first || (range && !second)) return is(TYPED_STATE.partial, open);
  if (!second) return is(TYPED_STATE.value, first);
  if (second < first) return is(TYPED_STATE.problem, open, words.order);
  // The tap that would pick this end: the same rules, in one place.
  const picked = nextRange({ start: first, end: null }, second, rules, (day) => isDayDisabled(day, rules));
  return picked?.end ? is(TYPED_STATE.value, picked) : is(TYPED_STATE.problem, open, words.range);
};

/** The one date, or the start and the end, as the texts have them. */
export const getEnds = (value: DateDraft | undefined): [Date | null, Date | null] => {
  if (!value || Array.isArray(value)) return [null, null];
  return value instanceof Date ? [value, null] : [value.start, value.end];
};

/** The same day or days, whatever time a value carries: typing a date again isn't a change. */
export const isSameTyped = (a: DateDraft | undefined, b: DateDraft | undefined) => {
  const [first, second] = [getEnds(a), getEnds(b)];
  return first.every((day, i) => (day ? isSameDay(day, second[i]) : !second[i]));
};
