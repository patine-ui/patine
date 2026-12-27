/** What React Native's elements read, as in the DOM, that its types leave out. */
export interface MeasuredView {
  tagName?: string;
  clientWidth: number;
  scrollLeft: number;
  firstElementChild?: MeasuredView | null;
  parentElement?: MeasuredView | null;
}

/**
 * How far right of its measured place a view inside right-to-left sideways scroll views really is on iOS: React Native
 * measures there with each one's distance from the row's start as if it were from the left.
 */
export const mirroredError = (view: Pick<MeasuredView, 'parentElement'>) => {
  let error = 0;
  for (let at = view.parentElement; at; at = at.parentElement) {
    // A modal has a window of its own, so what scrolls around it doesn't move it.
    if (at.tagName === 'RN:ModalHostView') break;
    if (at.tagName !== 'RN:ScrollView') continue;
    const hidden = (at.firstElementChild?.clientWidth ?? 0) - at.clientWidth;
    if (hidden > 0) error += 2 * at.scrollLeft - hidden;
  }
  return error;
};
