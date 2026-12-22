import { SWITCH_LOOK } from './switch.constants';
import { getThumbTravel } from './switch.utils';

describe('getThumbTravel', () => {
  it('keeps an even inset at both ends', () => {
    const { off, on } = getThumbTravel(SWITCH_LOOK);
    expect(off).toBe(3);
    expect(SWITCH_LOOK.trackWidth - on - SWITCH_LOOK.thumb).toBe(off);
  });
});
