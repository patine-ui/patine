import { toLatinDigits, toLocaleDigits } from './digits.utils';

it('writes a number in the digits the locale writes its dates in', () => {
  expect(toLocaleDigits(2026, 'ar-EG')).toBe('٢٠٢٦');
  expect(toLocaleDigits('05', 'fa-IR')).toBe('۰۵');
  expect(['ar-AE', 'en-US', 'de-DE', 'he-IL', 'ja-JP', 'th-TH', 'not a locale'].map((locale) => toLocaleDigits(1990, locale))).toEqual(
    Array(7).fill('1990')
  );
  expect(toLocaleDigits(19, 'ar-AE-u-nu-arab')).toBe('١٩');
});

it('reads any of them back as Latin', () => {
  for (const locale of ['ar-EG', 'fa-IR', 'mr-IN', 'bn-BD', 'my-MM', 'dz-BT', 'en-US'])
    expect(toLatinDigits(toLocaleDigits('0123456789', locale))).toBe('0123456789');
  expect(toLatinDigits('مايو 7 AM')).toBe('مايو 7 AM');
});
