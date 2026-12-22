const RTL_MONEY = /\u200F\u200E?([-−+]?[^\s\u200E\u200F]+)\u00A0\u200F?([^\s\u200E\u200F]+)/g;
const MARKS = /[\u200E\u200F\u061C]/g;

/**
 * A number or amount in the order it's seen, left to right, without the invisible direction marks `Intl` puts in Hebrew,
 * Arabic and Persian: for what can't lay out mixed directions by itself, such as SVG text or digits drawn one by one.
 */
export const toVisualOrder = (text: string) => text.replace(RTL_MONEY, '$2\u00A0$1').replace(MARKS, '');
