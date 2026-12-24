import type { KeyLabels } from '@/core/theme/labels.types';
import type { KbdLook } from './kbd.types';

/** An outlined keycap; its bottom edge is heavier. */
export const KBD_LOOK: KbdLook = { fill: 'surface', radius: 6 };

export const KBD_SIZE = {
  sm: { height: 20, minWidth: 20, paddingX: 4, text: 'xs' },
  md: { height: 24, minWidth: 24, paddingX: 6, text: 'sm' },
} as const;

/** Which of `labels.keys` names each symbol, so a screen reader says "Command K", not "place of interest sign K". */
export const KEY_NAMES: Record<string, keyof KeyLabels> = {
  '⌘': 'command',
  '⇧': 'shift',
  '⌥': 'option',
  '⌃': 'control',
  '↵': 'enter',
  '⏎': 'return',
  '⌫': 'delete',
  '⎋': 'escape',
  '⇥': 'tab',
  '↑': 'up',
  '↓': 'down',
  '←': 'left',
  '→': 'right',
  '⇪': 'capsLock',
  '␣': 'space',
};

/** On the web, for a theme with no `mono` font of its own. */
export const MONO_FONT = 'ui-monospace, SFMono-Regular, Menlo, monospace';
