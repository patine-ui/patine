import type { KeyLabels } from '@/core/theme/labels.types';
import type { Design } from '@/core/theme/theme.types';
import type { KbdDesign } from './kbd.types';

/** brand and web: an outlined keycap with a heavier bottom edge, as GitHub and shadcn draw it. iOS and Material: a flat tonal chip. */
export const KBD_DESIGN: Record<Design, KbdDesign> = {
  brand: { keycap: true, fill: 'surface', radius: 6 },
  ios: { keycap: false, fill: 'surface', radius: 6 },
  material: { keycap: false, fill: 'primaryMuted', radius: 8 },
  web: { keycap: true, fill: 'surface', radius: 4 },
};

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

export const MONO_FONT = 'ui-monospace, SFMono-Regular, Menlo, monospace';
