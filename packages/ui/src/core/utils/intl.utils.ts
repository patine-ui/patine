import type { Locale } from '@/core/core.types';

/** `fn()`, or `fallback` when it throws or returns nothing: `Intl` support varies by engine and locale (Hermes has no `Intl.DisplayNames`). */
export const safe = <T>(fn: () => T | null | undefined, fallback: T): T => {
  try {
    const v = fn();
    return v ?? fallback;
  } catch {
    return fallback;
  }
};

const displayNames = new Map<string, Intl.DisplayNames | null>();

/** Names of regions, languages… in `locale`, cached; null where the engine has no `Intl.DisplayNames` or doesn't know the locale. */
export const getDisplayNames = (type: Intl.DisplayNamesType, locale?: Locale) => {
  const key = `${type}|${locale ?? ''}`;
  if (!displayNames.has(key)) {
    displayNames.set(
      key,
      safe(() => new Intl.DisplayNames(locale, { type, fallback: 'none' }), null)
    );
  }
  return displayNames.get(key) ?? null;
};

/** Sorts names as `locale` does, or by code point where the engine has no `Intl.Collator`. */
export const getCompare = (locale?: Locale) =>
  safe(
    () => new Intl.Collator(locale).compare,
    (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0)
  );

/** A locale that asks for a calendar of its own, such as `fa-IR-u-ca-persian`. */
export const asksCalendar = (locale: string) => {
  const tag = locale.toLowerCase();
  const extension = tag.indexOf('-u-');
  return extension >= 0 && tag.includes('-ca-', extension + 2);
};
const dateFormats = new Map<string, Intl.DateTimeFormat>();

/**
 * The locale's date formatter, cached; English where the engine doesn't know the locale. Dates are Gregorian, as the grids and wheels
 * are: Persian and Thai would otherwise count a field's days or years in a calendar of their own. A `calendar` option or a locale with
 * `-u-ca-` still gets the one it asks for.
 */
export const dateFormat = (locale: Locale | undefined, options: Intl.DateTimeFormatOptions) => {
  const key = `${locale ?? ''}|${JSON.stringify(options)}`;
  let format = dateFormats.get(key);
  if (!format) {
    const asked = locale && asksCalendar(locale) ? options : { calendar: 'gregory', ...options };
    try {
      format = new Intl.DateTimeFormat(locale, asked);
    } catch {
      format = new Intl.DateTimeFormat('en-US', asked);
    }
    dateFormats.set(key, format);
  }
  return format;
};

const formats = new Map<string, Intl.NumberFormat>();
const numberFormat = (locale: Locale | undefined, options: Intl.NumberFormatOptions) => {
  const key = `${locale ?? ''}|${JSON.stringify(options)}`;
  let format = formats.get(key);
  if (!format) {
    format = new Intl.NumberFormat(locale, options);
    formats.set(key, format);
  }
  return format;
};

const MINUS = /[-\u2212]/;

const SHORT = ['', 'K', 'M', 'B', 'T'];

/** `value` in thousands, millions… with their letter after the last digit, so a currency's sign stays where the locale puts it. */
const compactNumber = (value: number, locale: Locale | undefined, options: Intl.NumberFormatOptions) => {
  // Without a limit Intl keeps two significant digits: 1.2K, 12K.
  const digits = (scaled: number) => options.maximumFractionDigits ?? (Math.abs(scaled) < 10 ? 1 : 0);
  const at = (step: number) => value / 1000 ** step;
  let step = 0;
  while (step < SHORT.length - 1 && Number(Math.abs(at(step)).toFixed(digits(at(step)))) >= 1000) step++;
  const text = numberFormat(locale, {
    ...options,
    minimumFractionDigits: options.minimumFractionDigits ?? 0,
    maximumFractionDigits: Math.max(digits(at(step)), options.minimumFractionDigits ?? 0),
  }).format(at(step));
  return text.replace(/([\d\u0660-\u0669\u06F0-\u06F9])(?=[^\d\u0660-\u0669\u06F0-\u06F9]*$)/, `$1${SHORT[step]}`);
};

/** The country before a dollar or a yen: "US$", "CA$", "JP¥". Not the letter that is part of a currency's own sign: "R$". */
const COUNTRY = /(?:[A-Z]{2}|A)(?=[$¥])/;

const writeNumber = (value: number, locale: Locale | undefined, options: Intl.NumberFormatOptions): string => {
  const { notation, signDisplay, ...plain } = options;
  const compact = notation === 'compact' && numberFormat('en', { notation }).format(1000) === '1,000';
  const signed =
    (signDisplay === 'always' || signDisplay === 'exceptZero') && numberFormat('en', { signDisplay: 'always' }).format(1) === '1';
  if (!compact && !signed) return numberFormat(locale, options).format(value);
  const write = (n: number) => (compact ? compactNumber(n, locale, plain) : numberFormat(locale, { ...plain, notation }).format(n));
  if (!signed || value < 0 || (value === 0 && signDisplay === 'exceptZero')) return write(value);
  // The minus shows where the locale puts a sign, with the direction mark that holds it there in right-to-left languages.
  const negative = value > 0 ? write(-value) : '';
  return MINUS.test(negative) ? negative.replace(MINUS, '+') : `+${write(value)}`;
};

/**
 * A number in the locale with Intl's options, its formatter cached. Hermes on Android ignores `currencyDisplay: 'narrowSymbol'`
 * ("US$593" for "$593" in British English), and Hermes on iOS ignores `notation: 'compact'` (12400 stays
 * "12,400") and `signDisplay: 'always' | 'exceptZero'`, so there they're written here.
 */
export const formatNumber = (value: number, locale?: Locale, options: Intl.NumberFormatOptions = {}): string => {
  const text = writeNumber(value, locale, options);
  return options.currencyDisplay === 'narrowSymbol' ? text.replace(COUNTRY, '') : text;
};
