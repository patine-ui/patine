import { IS_WEB } from '@/core/core.constants';

const HELD = 'data-held';

interface Page {
  createElement: (tag: 'style') => { textContent: string };
  head: { append: (sheet: unknown) => void };
}
const page = IS_WEB ? (globalThis as { document?: Page }).document : undefined;

// One rule, written when the file loads: a new stylesheet makes the browser restyle the page, which mustn't happen as a drag begins.
if (page) {
  const sheet = page.createElement('style');
  sheet.textContent = `[${HELD}],[${HELD}] *{cursor:grabbing !important}`;
  page.head.append(sheet);
}

/**
 * Closes the mouse's hand over a surface while it's dragged, and over every part of it: each card is a button with a
 * pointer of its own, which a cursor set on the surface alone would lose to. One attribute, no render.
 */
export const holdCursor = (surface: unknown, on: boolean) => {
  if (IS_WEB && surface) (surface as { toggleAttribute: (name: string, on: boolean) => void }).toggleAttribute(HELD, on);
};
