import { DEFAULT_LABELS } from '@/core/theme/labels.constants';
import { speakKeys } from './kbd.utils';

describe('speakKeys', () => {
  it('names the symbols and keeps plain keys', () => {
    expect(speakKeys(['⌘', '⇧', 'P'], DEFAULT_LABELS.keys)).toBe('Command Shift P');
    expect(speakKeys(['Ctrl', 'C'], DEFAULT_LABELS.keys)).toBe('Ctrl C');
  });
});
