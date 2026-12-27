import { SWITCH_LOOK } from './switch.constants';
import { getThumbTravel, landsOn } from './switch.utils';

describe('getThumbTravel', () => {
  it('keeps an even inset at both ends', () => {
    const { off, on } = getThumbTravel(SWITCH_LOOK);
    expect(off).toBe(3);
    expect(SWITCH_LOOK.trackWidth - on - SWITCH_LOOK.thumb).toBe(off);
  });
});

describe('landsOn', () => {
  it('is the side it is on, unless a flick carries it over', () => {
    expect(landsOn(0.6, 0, 80)).toBe(true);
    expect(landsOn(0.4, 0, 80)).toBe(false);
    expect(landsOn(0.2, 0.01, 80)).toBe(true);
    expect(landsOn(0.8, -0.01, 80)).toBe(false);
  });
});
