/** The little of a DOM element this reads; React Native has none. */
export interface FocusHost {
  parentElement: FocusHost | null;
  querySelector: (selector: string) => { focus: () => void } | null;
}

const FIELD = 'input, textarea, [aria-haspopup]';

/** Puts focus back in the field a button sits in, on the web: a button that goes away once pressed would leave it nowhere. */
export const focusFieldAround = (button: FocusHost | null) => {
  for (let box = button?.parentElement ?? null; box; box = box.parentElement) {
    const field = box.querySelector(FIELD);
    if (field) {
      field.focus();
      return;
    }
  }
};
