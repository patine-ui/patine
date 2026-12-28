import { scrollToField } from './scroll.utils';

const rect = (top: number, bottom: number) => () => ({
  top,
  bottom,
});

describe('scrollToField', () => {
  const scrollTo = jest.fn();
  const scroller = (scrollTop = 100) => ({
    scrollTop,
    scrollTo,
    getBoundingClientRect: rect(50, 350),
  });
  const field = (top: number, bottom: number, scrollTop?: number) => ({
    getBoundingClientRect: rect(top, bottom),
    parentElement: { parentElement: scroller(scrollTop) },
  });
  beforeEach(() => scrollTo.mockClear());

  it('leaves a field in view where it is', () => {
    scrollToField(field(100, 150), true);
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('brings a field under the edge up, with room for its hint', () => {
    scrollToField(field(400, 450), true);
    expect(scrollTo).toHaveBeenCalledWith({ y: 100 + 100 + 56, animated: true });
  });

  it('makes room for the line under a field that is itself in view', () => {
    scrollToField(field(310, 340), true);
    expect(scrollTo).toHaveBeenCalledWith({ y: 100 - 10 + 56, animated: true });
  });

  it('brings a field above the top down, with room for its label', () => {
    scrollToField(field(0, 40), false);
    expect(scrollTo).toHaveBeenLastCalledWith({ y: 100 - 50 - 32, animated: false });
    scrollToField(field(40, 80, 10), false);
    expect(scrollTo).toHaveBeenLastCalledWith({ y: 0, animated: false });
  });

  it('shows the top of a field taller than the view', () => {
    scrollToField(field(200, 900), true);
    expect(scrollTo).toHaveBeenCalledWith({ y: 100 + 150 - 32, animated: true });
  });

  it('brings the list under a field in with it, and never scrolls the field away for a long one', () => {
    scrollToField(field(300, 330), true, { getBoundingClientRect: rect(338, 438) });
    expect(scrollTo).toHaveBeenLastCalledWith({ y: 100 + 88 + 12, animated: true });
    scrollToField(field(300, 330), true, { getBoundingClientRect: rect(338, 900) });
    expect(scrollTo).toHaveBeenLastCalledWith({ y: 100 + 250 - 32, animated: true });
  });

  it('leaves a field and its list where they are when both are in view', () => {
    scrollToField(field(100, 130), true, { getBoundingClientRect: rect(138, 330) });
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('does nothing for a field nothing scrolls', () => {
    scrollToField({ getBoundingClientRect: rect(400, 450), parentElement: null }, true);
    expect(scrollTo).not.toHaveBeenCalled();
  });
});
