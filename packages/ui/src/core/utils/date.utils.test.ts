import {
  addMonths,
  buildMonthGrid,
  clampDate,
  daysInMonth,
  fromDateKey,
  getFirstDayOfWeek,
  getMonthNames,
  getWeekdayNames,
  isBetweenDays,
  isDayPeriodFirst,
  isOutOfRange,
  toDateKey,
  uses12HourClock,
} from './date.utils';

describe('date utils', () => {
  test('daysInMonth handles leap years', () => {
    expect(daysInMonth(2024, 1)).toBe(29);
    expect(daysInMonth(2026, 1)).toBe(28);
    expect(daysInMonth(2026, 11)).toBe(31);
  });
  test('fromDateKey is the local midnight of the day toDateKey names', () => {
    expect(fromDateKey('2026-03-09')).toEqual(new Date(2026, 2, 9));
    expect(toDateKey(fromDateKey('2024-02-29'))).toBe('2024-02-29');
  });
  test('addMonths clamps the day', () => {
    expect(toDateKey(addMonths(new Date(2026, 0, 31), 1))).toBe('2026-02-28');
    expect(toDateKey(addMonths(new Date(2026, 2, 15), -3))).toBe('2025-12-15');
  });
  test('month grid starts on the requested weekday', () => {
    const sun = buildMonthGrid(2026, 9, 0); // Oct 2026, Oct 1 is Thursday
    expect(sun).toHaveLength(6);
    expect(sun[0]?.[0]?.getDay()).toBe(0);
    expect(sun[0]?.[4] && toDateKey(sun[0][4])).toBe('2026-10-01');
    const mon = buildMonthGrid(2026, 9, 1, false);
    expect(mon[0]?.[0]?.getDay()).toBe(1);
    expect(mon).toHaveLength(5);
  });
  test('range helpers', () => {
    const a = new Date(2026, 9, 10),
      b = new Date(2026, 9, 20);
    expect(isBetweenDays(new Date(2026, 9, 15, 23), a, b)).toBe(true);
    expect(isBetweenDays(a, a, b)).toBe(false);
    expect(isOutOfRange(new Date(2026, 9, 9), a, b)).toBe(true);
    expect(isOutOfRange(new Date(2026, 9, 10, 18), a, b)).toBe(false);
    expect(clampDate(new Date(2027, 0, 1), a, b).getTime()).toBe(b.getTime());
  });
  test('locale helpers', () => {
    expect(uses12HourClock('en-US')).toBe(true);
    expect(uses12HourClock('pt-PT')).toBe(false);
    expect(getMonthNames('en-US')[0]).toBe('January');
    expect(getFirstDayOfWeek('de-DE')).toBe(1);
  });

  test('getFirstDayOfWeek agrees with Intl where the engine has no Intl.Locale, as Hermes', () => {
    const locales = [
      'en-US',
      'en-GB',
      'en',
      'de',
      'de-DE',
      'ja',
      'ja-JP',
      'ar-EG',
      'ar-SA',
      'fa',
      'pt-PT',
      'zh-Hant-TW',
      'fr-CA',
      'en-GB-u-ca-buddhist',
    ];
    const expected = [0, 1, 0, 1, 1, 0, 0, 6, 0, 6, 0, 0, 0, 1];
    expect(locales.map(getFirstDayOfWeek)).toEqual(expected);
    const { Locale } = Intl;
    Object.assign(Intl, { Locale: undefined });
    try {
      expect(locales.map(getFirstDayOfWeek)).toEqual(expected);
    } finally {
      Object.assign(Intl, { Locale });
    }
  });
});

it('knows where a language writes AM and PM', () => {
  expect(['en-US', 'he', 'ar', 'ko', 'zh'].map(isDayPeriodFirst)).toEqual([false, false, false, true, true]);
});

describe('getWeekdayNames', () => {
  it('uses one letter where the short names are too long for a day column', () => {
    expect(getWeekdayNames('en-US')[3]).toBe('Wed');
    expect(getWeekdayNames('ar')[3]).toBe(getWeekdayNames('ar', 'narrow')[3]);
    expect(getWeekdayNames('ar')[3]).not.toContain('الأربعاء');
  });
});
