import type { Locale } from '@/core/core.types';
import { formatDate } from './date.utils';

const LATIN = [...'0123456789'];
const sets = new Map<string, string[]>();

/** The ten digits the locale's dates are written in, read off its own minutes: they are the same in every calendar. */
const getDigits = (locale?: Locale) => {
  const key = locale ?? '';
  let digits = sets.get(key);
  if (!digits) {
    digits = LATIN.map((latin, minute) => [...formatDate(new Date(2021, 0, 1, 0, minute), locale, { minute: 'numeric' })].pop() ?? latin);
    // An engine that writes anything else after the number.
    if (new Set(digits).size < LATIN.length) digits = LATIN;
    sets.set(key, digits);
  }
  return digits;
};

/** A number of ours in the digits `formatDate` writes in the locale, so one picker never shows two kinds. Only for what is drawn or said. */
export const toLocaleDigits = (text: string | number, locale?: Locale) => {
  const digits = getDigits(locale);
  return String(text).replace(/[0-9]/g, (digit) => digits[Number(digit)] ?? digit);
};

/** The zeros of the scripts whose locales write dates in digits of their own: Arabic, Persian, Hindi, Bengali, Tibetan, Burmese and Santali. */
const ZEROS = [0x0660, 0x06f0, 0x0966, 0x09e6, 0x0f20, 0x1040, 0x1c50];

/** What was typed, or a label of ours, in Latin digits, whichever keyboard or locale it came from. */
export const toLatinDigits = (text: string) =>
  text.replace(/[\u0660-\u1c59]/g, (char) => {
    const code = char.charCodeAt(0);
    const zero = ZEROS.find((first) => code >= first && code < first + 10);
    return zero === undefined ? char : String(code - zero);
  });
