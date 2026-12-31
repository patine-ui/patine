import type { ViewStyle } from 'react-native';

import { IS_WEB } from '@/core/core.constants';
import type { Rect } from '@/core/core.types';

/**
 * Turns how far a right-to-left row has scrolled from its start into its scroll view's `contentOffset.x`, and back. Native
 * counts from the left edge, so the start is the furthest it goes (`max`); browsers count down from 0.
 */
export const flipScrollX = (x: number, max: number) => (IS_WEB ? 0 - x : max - x);

/** Whether a scroll view's content is a column with a widest width, centered in it. */
export const isCentredColumn = (style: ViewStyle | null | undefined) => style?.maxWidth !== undefined && style.alignSelf === 'center';

/** What a field and the scroll view around it answer as host nodes (React Native 0.82 and later). */
export interface FieldNode {
  getBoundingClientRect?: () => Pick<Rect, 'top' | 'bottom'>;
  parentElement?: FieldNode | null;
  scrollTop?: number;
  scrollTo?: (options: { y: number; animated: boolean }) => void;
}

/** Room around a field brought into view: its label above, and below it its frame and two lines of a hint or an error. */
const FIELD_ROOM = { above: 32, below: 56 } as const;
/** The box a TextField draws around its input. */
const FIELD_FRAME = 12;

const scrollerOf = (field: FieldNode) => {
  let scroller = field.parentElement;
  while (scroller && !scroller.scrollTo) scroller = scroller.parentElement;
  return scroller;
};

/** Two rows of a list: what it keeps when there is hardly any room. */
const PANEL_LEAST = 112;

/**
 * The most a list open under `field` can be and still be seen whole above the keyboard, once `scrollToField` has brought the two
 * into view: what's between the field, at the top of what scrolls it, and the lower of that view's end and the keyboard's top.
 * With nothing that scrolls, what's under the list as it stands.
 */
export const panelRoom = (field: FieldNode, panel: FieldNode, keyboardTop: number) => {
  const box = scrollerOf(field)?.getBoundingClientRect?.();
  const at = field.getBoundingClientRect?.();
  const top = panel.getBoundingClientRect?.().top;
  if (!at || top === undefined) return;
  const room = box ? Math.min(box.bottom, keyboardTop) - box.top - FIELD_ROOM.above - (top - at.top) : keyboardTop - top;
  return Math.max(PANEL_LEAST, Math.floor(room - FIELD_FRAME));
};

/**
 * Scrolls whatever holds `field` until it's in view, its top first when it's taller than the view. Nothing when it's in view
 * already. With `panel`, a list open under the field, the two are brought in together.
 */
export const scrollToField = (field: FieldNode, animated: boolean, panel?: FieldNode | null) => {
  const scroller = scrollerOf(field);
  const box = scroller?.getBoundingClientRect?.();
  const at = field.getBoundingClientRect?.();
  if (!box || !at) return;
  const above = at.top - box.top;
  const end = panel?.getBoundingClientRect?.().bottom;
  const under = end === undefined ? at.bottom - box.bottom + FIELD_ROOM.below : end - box.bottom + FIELD_FRAME;
  if (above >= FIELD_FRAME && under <= 0) return;
  const by = above < FIELD_FRAME ? above - FIELD_ROOM.above : Math.min(under, Math.max(0, above - FIELD_ROOM.above));
  if (!by) return;
  scroller?.scrollTo?.({ y: Math.max(0, (scroller.scrollTop ?? 0) + by), animated });
};
