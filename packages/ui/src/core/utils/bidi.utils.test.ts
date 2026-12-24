import { toVisualOrder } from './bidi.utils';

const money = (value: number, locale: string, currency: string) =>
  new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 0 }).format(value);

describe('toVisualOrder', () => {
  it('draws amounts as they read, with no direction marks', () => {
    expect(toVisualOrder(money(200, 'ar', 'EUR'))).toBe('€\u00A0200');
    expect(toVisualOrder(money(-5, 'ar', 'EUR'))).toBe('€\u00A0-5');
    // Hebrew puts a second mark, before the currency.
    expect(toVisualOrder(money(-5, 'he', 'EUR'))).toBe('€\u00A0-5');
    expect(toVisualOrder(`${money(1200, 'ar', 'USD')} · 12%`)).toBe('US$\u00A01,200 · 12%');
    expect(toVisualOrder('\u200E+3.88%')).toBe('+3.88%');
  });

  it('leaves other labels alone', () => {
    for (const label of ['$12.4K', money(1200, 'fr', 'EUR'), 'المنزل والفواتير', '']) expect(toVisualOrder(label)).toBe(label);
  });
});
