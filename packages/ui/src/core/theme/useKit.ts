import { useMemo } from 'react';

import { SIGNATURE_ACCENTS } from './kit.constants';
import type { KitAccent, KitColor, KitInk } from './kit.types';
import { resolveAccent, resolveInk } from './kit.utils';
import { useTheme } from './ThemeProvider';
import type { Theme } from './theme.types';

/** One set of neutrals a theme, the same object for every piece, so a memoised part isn't drawn again. */
const inks = new WeakMap<Theme, KitInk>();
const inkOf = (theme: Theme) => {
  const known = inks.get(theme);
  if (known) return known;
  const ink = resolveInk(theme);
  inks.set(theme, ink);
  return ink;
};

/** A piece's colours in the app's theme. `accent` is a name of the kit's or any colour; left out, the theme's primary. */
export const useKit = (accent?: KitColor) => {
  const theme = useTheme();
  // The kit's own entry, so that a changed one reaches the pieces.
  const named = SIGNATURE_ACCENTS[accent as KitAccent];
  // biome-ignore lint/correctness/useExhaustiveDependencies: `named` is what `accent` stands for
  const tones = useMemo(() => resolveAccent(accent, theme.colors), [accent, named, theme.colors]);
  return {
    dark: theme.dark,
    ink: inkOf(theme),
    accent: tones,
  };
};
