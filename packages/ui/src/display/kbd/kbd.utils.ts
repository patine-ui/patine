import type { KeyLabels } from '@/core/theme/labels.types';
import { KEY_NAMES } from './kbd.constants';

/** How a screen reader should say a shortcut: symbols as words, keys joined by spaces. */
export const speakKeys = (keys: readonly string[], names: KeyLabels) =>
  keys
    .map((key) => {
      const name = KEY_NAMES[key];
      return name ? names[name] : key;
    })
    .join(' ');
