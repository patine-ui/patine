import { formatNumber, safe } from './intl.utils';

describe('safe', () => {
  it('returns the result, or the fallback when it throws or is empty', () => {
    expect(safe(() => 'ok', 'fallback')).toBe('ok');
    expect(
      safe(() => {
        throw new RangeError('bad locale');
      }, 'fallback')
    ).toBe('fallback');
    expect(safe<string>(() => undefined, 'fallback')).toBe('fallback');
  });
});

describe('formatNumber', () => {
  it("writes a currency's bare sign where the engine leaves the country before it", () => {
    const Real = Intl.NumberFormat;
    const write = () =>
      (
        [
          ['en-GB', 'USD'],
          ['en-US', 'CAD'],
          ['en-US', 'AUD'],
          ['pt-BR', 'BRL'],
          ['en-US', 'EUR'],
        ] as const
      ).map(([locale, currency]) =>
        formatNumber(593, locale, { style: 'currency', currency, currencyDisplay: 'narrowSymbol', maximumFractionDigits: 0 })
      );
    const expected = ['$593', '$593', '$593', 'R$\u00A0593', '€593'];
    // As Hermes on Android: the option is taken and does nothing. First, before the formatters are cached.
    class Hermes extends Real {
      constructor(locale?: string, { currencyDisplay, ...options }: Intl.NumberFormatOptions = {}) {
        super(locale, options);
      }
    }
    Object.assign(Intl, { NumberFormat: Hermes });
    try {
      expect(write()).toEqual(expected);
    } finally {
      Object.assign(Intl, { NumberFormat: Real });
    }
    expect(formatNumber(593, 'en-GB', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })).toBe('US$593');
  });

  const compact = { notation: 'compact', maximumFractionDigits: 1 } as const;
  const usd = { style: 'currency', currency: 'USD', ...compact } as const;
  const cases: [number, string, Intl.NumberFormatOptions][] = [
    [0, 'en-US', compact],
    [999, 'en-US', compact],
    [12_400, 'en-US', compact],
    [-12_400, 'en-US', compact],
    [999_960, 'en-US', compact],
    [1_000_000, 'en-US', compact],
    [1240, 'en-US', { notation: 'compact' }],
    [19_812_000, 'en-US', { notation: 'compact' }],
    [1_930_000_000_000, 'en-US', { ...usd, maximumFractionDigits: 2 }],
    [4120, 'en-US', { ...usd, maximumFractionDigits: 0 }],
    [12_400, 'he', compact],
    [12.5, 'en-US', { signDisplay: 'always' }],
    [12.5, 'ar', { signDisplay: 'always' }],
    [5, 'ar', { style: 'currency', currency: 'USD', signDisplay: 'always' }],
    [0, 'en-US', { signDisplay: 'always' }],
    [-3, 'en-US', { signDisplay: 'exceptZero' }],
    [0, 'en-US', { signDisplay: 'exceptZero' }],
  ];
  // Hebrew's short pattern may add an invisible direction mark; what's read is the same.
  const seen = (text: string) => text.replace(/\u200F/g, '');
  const write = () => cases.map(([value, locale, options]) => seen(formatNumber(value, locale, options)));

  it('writes the same on Hermes, which ignores compact notation and the sign', () => {
    const expected = write();
    expect(expected[2]).toBe('12.4K');
    const Real = Intl.NumberFormat;
    // As Hermes on iOS: the options are taken and do nothing.
    class Hermes extends Real {
      constructor(locale?: string, { notation, signDisplay, ...options }: Intl.NumberFormatOptions = {}) {
        super(locale, options);
      }
    }
    Object.assign(Intl, { NumberFormat: Hermes });
    try {
      jest.isolateModules(() => {
        const { formatNumber: onHermes } = jest.requireActual<typeof import('./intl.utils')>('./intl.utils');
        expect(cases.map(([value, locale, options]) => seen(onHermes(value, locale, options)))).toEqual(expected);
      });
    } finally {
      Object.assign(Intl, { NumberFormat: Real });
    }
  });
});
