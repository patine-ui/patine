import { type FocusHost, focusFieldAround } from './fieldFocus.utils';

const box = (parentElement: FocusHost | null, field: { focus: () => void } | null = null): FocusHost => ({
  parentElement,
  querySelector: () => field,
});

describe('focusFieldAround', () => {
  it('focuses the closest field around the button', () => {
    const near = { focus: jest.fn() };
    const far = { focus: jest.fn() };
    focusFieldAround(box(box(box(box(null, far), near))));
    expect(near.focus).toHaveBeenCalledTimes(1);
    expect(far.focus).not.toHaveBeenCalled();
  });

  it('does nothing without one', () => {
    expect(() => focusFieldAround(box(box(null)))).not.toThrow();
    expect(() => focusFieldAround(null)).not.toThrow();
  });
});
