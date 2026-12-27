import { DEFAULT_LABELS } from '@/core/theme/labels.constants';
import { dotTurn, typingLabel } from './typing.utils';

const LABELS = DEFAULT_LABELS.typingIndicator;

describe('typingLabel', () => {
  it('names who is typing', () => {
    expect(typingLabel(LABELS, 'Maya')).toBe('Maya is typing');
    expect(typingLabel(LABELS, '  ')).toBe('Typing');
    expect(typingLabel(LABELS)).toBe('Typing');
  });
});

describe('dotTurn', () => {
  it('lights each dot in order, and none at either end of the loop', () => {
    const turns = [0, 1, 2].map((i) => dotTurn(i, 3));
    expect(turns.map((turn) => turn.peak)).toEqual([0.25, 0.5, 0.75]);
    for (const { peak, reach } of turns) {
      expect(peak - reach).toBeGreaterThanOrEqual(0);
      expect(peak + reach).toBeLessThanOrEqual(1);
    }
  });
});
