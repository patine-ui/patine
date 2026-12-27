import { IS_WEB } from '@/core/core.constants';
import type { WebElement } from '@/core/core.types';

export const optionId = (listId: string, index: number) => `${listId}-${index}`;

/** Ties the text to its suggestions on the web, where the caret stays while the highlight moves. */
export const comboboxProps = (open: boolean, listId: string, active: number) =>
  IS_WEB
    ? {
        role: 'combobox' as const,
        'aria-expanded': open,
        'aria-autocomplete': 'list',
        'aria-controls': open ? listId : undefined,
        'aria-activedescendant': open && active >= 0 ? optionId(listId, active) : undefined,
      }
    : null;

/** Spread on what's pressed beside the text: on the web the press leaves the caret where it is, so nothing blurs. */
export const KEEP_FOCUS = IS_WEB ? { onMouseDown: (e: { preventDefault: () => void }) => e.preventDefault() } : {};

type OptionPage = { document?: { getElementById: (id: string) => WebElement | null } };

/** The option's element on the web page, or null while a long list hasn't drawn it. */
export const optionElement = (listId: string, index: number) =>
  (globalThis as OptionPage).document?.getElementById(optionId(listId, index)) ?? null;
