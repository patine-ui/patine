import type { PlatformOSType } from 'react-native';

import type { Locale } from '@/core';
import { IS_WEB, PICKER_DISPLAY, PLATFORM } from '@/core/core.constants';
import type { WebElement } from '@/core/core.types';
import type { Labels } from '@/core/theme/labels.types';
import { formatDate, getMonthNames, isOutOfRange, isSameDay } from '@/core/utils/date.utils';
import { toLatinDigits, toLocaleDigits } from '@/core/utils/digits.utils';
import { asksCalendar, dateFormat } from '@/core/utils/intl.utils';
import { FIELD_PRESENTATION } from '@/overlays/sheet/sheet.constants';
import type { FieldPresentation } from '@/overlays/sheet/sheet.types';
import { CALENDAR_MODE } from '@/pickers/calendar/calendar.constants';
import type { RangeRules } from '@/pickers/calendar/calendar.types';
import { isDayDisabled, nextRange } from '@/pickers/calendar/calendar.utils';
import { getDateParts } from '@/pickers/date/date.utils';
import {
  DATE_PART,
  FALLBACK_DATE_ORDER,
  FIRST_TYPED_YEAR,
  LARGEST_FIRST_DIGIT,
  OWN_YEARS,
  PART_DIGITS,
  SHORT_YEAR_AHEAD,
  TYPED_STATE,
} from './date.constants';
import type { DateDraft, DatePart, DatePattern, DatePickerSheetProps, TypedCaret, TypedDay, TypedReading, TypedRules } from './date.types';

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
    const parts = getDateParts(locale, { day: '2-digit', month: '2-digit', year: 'numeric' });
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

/** The pattern's letters after the text, or null for a text with a form of its own: longer, or with a month's name. */
const readPattern = (text: string, letters: Record<DatePart, string>, locale?: Locale) => {
  const { order, separators } = getDatePattern(locale);
  // One for each character typed: a letter in some scripts is more than one.
  const places = order.flatMap((part, i) => [...Array<string>(PART_DIGITS[part]).fill(letters[part]), ...(separators[i] ?? '')]);
  const typed = [...toLatinDigits(text)];
  const between = separators.join('');
  const fits = typed.every((char, i) => (/\d/.test(char) ? !between.includes(places[i] ?? between) : char === places[i]));
  return fits && !LETTERS.test(typed.join('')) ? places.slice(typed.length).join('') : null;
};

/** What is still to be typed, in the pattern's letters: after `01/0` it is `D/YYYY`. Nothing once a text has a form of its own. */
export const getPatternRest = (...of: Parameters<typeof readPattern>) => readPattern(...of) ?? '';

/** Whether a text stands in the pattern's own places, half typed or whole. */
export const isInPattern = (...of: Parameters<typeof readPattern>) => readPattern(...of) !== null;

/** Holds letters apart that would join into one stroke, as three Arabic ones do. */
const APART = '\u200c';

/** The digits typed as they are drawn before that rest: their last separator stays with them in a right-to-left page. */
export const drawDigits = (text: string, pattern: DatePattern) => (isPatternRtl(pattern) ? text : `\u202d${text}\u202c`);

/**
 * The pattern's rest as it is drawn: in the order the digits have, whichever script its letters are of. Arabic letters after a date that
 * reads left to right are held to that, and Latin ones after Arabic digits start a run of their own.
 */
export const drawPatternRest = (rest: string, pattern: DatePattern) => {
  const apart = /[\u0600-\u06ff]/.test(rest) ? rest.replace(/(\S)(?=\1)/g, `$1${APART}`) : rest;
  return isPatternRtl(pattern) ? apart.replace(/[A-Z]+/gi, '\u200f$&\u200f') : `\u202d${apart}\u202c`;
};

/**
 * The text after a keystroke. Only a character added at the end is helped along: the separator comes by itself after a whole part, and a
 * digit that can't start one gets its zero. An edit in the middle, a deletion or a paste stays as it was made, so the caret never jumps.
 * A digit added to a whole date starts another when the text is `untouched`: iOS drops the selection as the words turn into digits.
 */
export const typeDate = (before: string, after: string, locale?: Locale, untouched = false): string => {
  const pattern = getDatePattern(locale);
  const next = toLatinDigits(after);
  const last = toLatinDigits(before);
  if (LETTERS.test(next)) return after;
  if (untouched && next.length === last.length + 1 && readDate(last, locale).state === 'date') {
    const at = [...last].findIndex((char, i) => char !== next[i]);
    const key = next.charAt(at < 0 ? last.length : at);
    if (/\d/.test(key)) return typeDate('', key, locale);
  }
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

/** What was typed between two texts, from where the caret is after it. Null when the text after the caret isn't the first one's. */
const readEdit = (from: string, next: string, caret: number) => {
  const tail = next.slice(caret);
  if (!from.endsWith(tail)) return null;
  const head = from.slice(0, from.length - tail.length);
  const typed = next.slice(0, caret);
  let at = 0;
  while (at < Math.min(head.length, typed.length) && head[at] === typed[at]) at += 1;
  return {
    removed: head.length - at,
    inserted: typed.slice(at),
  };
};

/**
 * The text after what a phone reports, and where the caret stands in it. The phone may not have drawn our last text yet when the next key
 * comes, so the edit is read against the text it did have (`native`) when that explains it better. And a rewritten text leaves the
 * phone's caret anywhere, so a key goes in at ours (`caret`).
 */
export const followTyping = (text: string, native: string | undefined, caret: TypedCaret, next: string, at: number) => {
  const ours = readEdit(text, next, at);
  const theirs = native === undefined ? null : readEdit(native, next, at);
  const size = (edit: typeof ours) => (edit ? edit.removed + edit.inserted.length : Number.POSITIVE_INFINITY);
  const late = size(theirs) > 0 && size(theirs) < size(ours);
  const edit = late ? theirs : ours;
  const key = edit && edit.inserted.length === 1 && !edit.removed;
  const back = late && edit?.removed === 1 && !edit.inserted;
  if (!key && !back) {
    return {
      text: next,
      caret: at,
    };
  }
  const start = back && caret.start === caret.end ? Math.max(caret.start - 1, 0) : caret.start;
  return {
    text: text.slice(0, start) + edit.inserted + text.slice(caret.end),
    caret: start + edit.inserted.length,
  };
};

/** The part of the date a caret stands in, counted from the start. */
export const getPartAt = (text: string, caret: number) => toLatinDigits(text).slice(0, caret).match(/\D+/g)?.length ?? 0;

/** The part an edit leaves unfinished: the caret is still in it, with more of the date after it or digits to come. */
export const getOpenPart = (before: string, after: string, locale?: Locale): number | undefined => {
  const [was, now] = [toLatinDigits(before), toLatinDigits(after)];
  const shortest = Math.min(was.length, now.length);
  let start = 0;
  while (start < shortest && was[start] === now[start]) start += 1;
  let tail = 0;
  while (tail < shortest - start && was[was.length - 1 - tail] === now[now.length - 1 - tail]) tail += 1;
  if (/\D/.test(was.slice(start, was.length - tail) + now.slice(start, now.length - tail))) return undefined;
  const part = getPartAt(now, start);
  const parts = now.split(/\D+/);
  const size = PART_DIGITS[getDatePattern(locale).order[part] ?? DATE_PART.year];
  return part < parts.length - 1 || (parts[part] ?? '').length < size ? part : undefined;
};

/** Whether a year is one of the locale's own calendar, not of ours. */
const isOwnYear = (year: number, locale?: Locale) => {
  const tag = (locale ?? dateFormat(locale, {}).resolvedOptions().locale).toLowerCase().replace(/_/g, '-');
  return OWN_YEARS.some((own) => own.locale.test(tag) && year >= own.from && year <= own.to);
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

/** The text without the weekdays' names that stand in it as words, so Spanish `mar, 5 oct` isn't March. */
const dropWeekdays = (text: string, locale?: Locale) => {
  const names = (['long', 'short'] as const)
    .flatMap((weekday) =>
      Array.from({ length: 7 }, (_, i) =>
        dateFormat(locale, { weekday })
          .format(new Date(2021, 7, 1 + i))
          .toLowerCase()
          .replace(/\.$/, '')
      )
    )
    .sort((a, b) => b.length - a.length);
  const isEdge = (char = ' ') => /[\s.,()\u060c]/.test(char);
  return names.reduce((left, name) => {
    const at = left.indexOf(name);
    return at >= 0 && isEdge(left[at - 1]) && isEdge(left[at + name.length]) ? left.replace(name, ' ') : left;
  }, text);
};

const readNamedParts = (text: string, locale?: Locale): Parts | null => {
  const lower = text.toLowerCase();
  const months = getMonthWords(locale);
  const findMonth = (within: string) => months.find(({ word }) => within.includes(word));
  // `mar` alone is March: a weekday is only dropped where a month is left.
  const dropped = dropWeekdays(lower, locale);
  const kept = findMonth(dropped) ? dropped : lower;
  const named = findMonth(kept);
  if (!named) return null;
  const left = kept.replace(named.word, ' ');
  const other = findMonth(left);
  const [first = '', second = '', ...more] = left.match(/\d+/g) ?? [];
  if (!second || more.length || (other && other.month !== named.month)) return NO_PARTS;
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
  if (isOwnYear(year, locale) || year < FIRST_TYPED_YEAR || date.getMonth() !== month || date.getDate() !== day)
    return { state: 'invalid' };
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

/** Whether a picker's value can be typed: one date or a range, on a calendar, in a locale whose years are the calendar's own. */
export const canTypeDate = ({
  typeable = true,
  mode,
  display,
  locale,
}: Pick<DatePickerSheetProps, 'typeable' | 'mode' | 'display' | 'locale'>) =>
  typeable &&
  display !== PICKER_DISPLAY.wheel &&
  (mode === undefined || mode === CALENDAR_MODE.single || mode === CALENDAR_MODE.range) &&
  !(locale && asksCalendar(locale));

/** A dropdown is typed in on the web alone: on a phone the keyboard would cover it. A picker expanded in place has no head for a line. */
export const canTypeIn = (presentation: FieldPresentation | undefined, platform: PlatformOSType) =>
  presentation !== FIELD_PRESENTATION.inline && (presentation !== FIELD_PRESENTATION.dropdown || platform === PLATFORM.web);

/** The picker's own limits, as the text is held to them. */
export const getTypedRules = (props: DatePickerSheetProps, locale: Locale | undefined): TypedRules => {
  const { minDate, maxDate, isDateDisabled, markedDates } = props;
  const { minRangeDays, maxRangeDays, allowSingleDayRange } = props as RangeRules;
  return {
    locale,
    range: props.mode === CALENDAR_MODE.range,
    minDate,
    maxDate,
    isDateDisabled,
    markedDates,
    minRangeDays,
    maxRangeDays,
    allowSingleDayRange,
  };
};

const DAY_STOP = '[role="grid"] [tabindex="0"]';

/** On the web, moves focus from a text field over a calendar into its days: the chosen one, else today. */
export const focusDays = (field: unknown) => {
  if (!IS_WEB || !field) return;
  for (let box = (field as WebElement).parentElement; box; box = box.parentElement) {
    const [day] = Array.from(box.querySelectorAll(DAY_STOP));
    if (day) return day.focus({ preventScroll: true });
  }
};

interface PressPage {
  querySelector: (selector: string) => unknown;
  addEventListener: (type: string, listener: () => void, options: { once: boolean }) => void;
}

/**
 * Runs `show` now, or once the press that is on the page lets go. A message that comes in as a press takes the focus moves what is under
 * it, and the button pressed would be somewhere else by the time the finger is up.
 */
export const afterPress = (show: () => void) => {
  const page = IS_WEB ? (globalThis as { document?: PressPage }).document : undefined;
  if (!page?.querySelector(':active')) return show();
  let shown = false;
  const release = () => {
    if (!shown) setTimeout(show);
    shown = true;
  };
  for (const end of ['pointerup', 'pointercancel']) page.addEventListener(end, release, { once: true });
};

/** React Native's name for a birthday isn't one a browser knows, and its types leave out the browser's. */
export const getAutoComplete = (name: DatePickerSheetProps['autoComplete'] = 'off') =>
  IS_WEB && name === 'birthdate-full' ? ('bday' as 'birthdate-full') : name;
