import { createContext, memo, type ReactNode, useCallback, useContext, useEffect, useMemo, useSyncExternalStore } from 'react';
import { Appearance, Platform, useColorScheme, type ViewProps } from 'react-native';

import { IS_WEB } from '@/core/core.constants';
import type { DeepPartial } from '@/core/core.types';
import { SILENT } from '@/core/feedback/feedback.constants';
import { setFeedback } from '@/core/feedback/settings';
import { View } from '@/core/primitives/View';
import { DEFAULT_LABELS } from './labels.constants';
import type { Labels } from './labels.types';
import { COLOR_SCHEME, darkTheme, lightTheme } from './theme.constants';
import { styles } from './theme.styles';
import type { ColorScheme, LayoutDirection, PatineProviderProps, PlatformOS, Theme } from './theme.types';
import { getSystemDirection, mergeTheme, watchDirection, withFill, withReadablePrimary } from './theme.utils';

interface ThemeContextValue {
  platform?: PlatformOS;
  /** The theme every `useTheme()` without an override gets: the same object for all of them */
  resolved: Theme;
  /** The default words, with the provider's translations on top */
  labels: Labels;
  /** Which way text runs */
  dir: LayoutDirection;
  /** The same theme, every override in it, in the scheme asked for */
  inScheme: (dark: boolean) => Theme;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const InsideContext = createContext<ReactNode>(null);

const Inside = () => useContext(InsideContext);

/**
 * React Native Web turns start / end styles (marginStart, paddingEnd, `start`) into left / right by the direction a view's
 * `dir` hands down, not the page's: without this, a right-to-left page keeps left-to-right spacing. `dir` is a React Native
 * Web prop, missing from React Native's types. That view makes a new context value on every render, and every view and text
 * below reads it, so the box renders for a new direction only and takes what's inside past itself.
 */
const DirectionBox = memo(({ dir }: { dir: LayoutDirection }) => (
  <View {...({ dir } as ViewProps)} style={styles.contents}>
    <Inside />
  </View>
));

/** What's inside, in a direction, on the web. */
export const WebDirection = ({ dir, children }: { dir: LayoutDirection; children: ReactNode }) => (
  <InsideContext.Provider value={children}>
    <DirectionBox dir={dir} />
  </InsideContext.Provider>
);

export const PatineProvider = ({
  children,
  colorScheme = COLOR_SCHEME.auto,
  theme,
  darkTheme: dark,
  platform,
  labels,
  dir,
  feedback,
}: PatineProviderProps) => {
  const system = useColorScheme();
  const inherited = useDirection();
  const isDark = colorScheme === COLOR_SCHEME.auto ? system === COLOR_SCHEME.dark : colorScheme === COLOR_SCHEME.dark;
  const words = useMemo(() => mergeTheme(DEFAULT_LABELS, labels), [labels]);
  const inScheme = useCallback(
    (asked: boolean) => {
      const own = asked ? (dark ?? theme) : theme;
      return withReadablePrimary(mergeTheme(asked ? darkTheme : lightTheme, withFill(own)), own);
    },
    [theme, dark]
  );
  const resolved = useMemo(() => inScheme(isDark), [inScheme, isDark]);
  const value = useMemo<ThemeContextValue>(
    () => ({
      platform,
      resolved,
      labels: words,
      dir: dir ?? inherited,
      inScheme,
    }),
    [resolved, platform, words, dir, inherited, inScheme]
  );
  useEffect(() => {
    // One mixer for the page: a provider inside another says nothing, unless it was asked to.
    if (feedback === undefined) return;
    const own = feedback === false ? SILENT : feedback;
    setFeedback(own);
    // Takes back only what it set.
    return () => setFeedback(Object.fromEntries(Object.keys(own).map((name) => [name, undefined])));
  }, [feedback]);
  return (
    <ThemeContext.Provider value={value}>
      {IS_WEB ? (
        <WebDirection dir={value.dir}>{children}</WebDirection>
      ) : dir ? (
        // Native layout runs the system's way (or the outer provider's) until a view says otherwise. The same view stays
        // when they agree, with no box and nothing native behind it, so switching languages doesn't remount the app.
        <View pointerEvents="box-none" style={dir === inherited ? styles.contents : styles[dir]}>
          {children}
        </View>
      ) : (
        children
      )}
    </ThemeContext.Provider>
  );
};

/** The default words components show and say: English, or the provider's `labels` on top. */
export const useLabels = (): Labels => useContext(ThemeContext)?.labels ?? DEFAULT_LABELS;

const subscribeNone = () => () => undefined;
const serverDirection = (): LayoutDirection => (IS_WEB ? 'ltr' : getSystemDirection());

/**
 * Which way text runs: the nearest provider's `dir`, or the app's own (see `getSystemDirection`). Only what's outside every
 * provider, the root one first, watches the page. The server can't see the page's `dir`: it renders left to right, and the client
 * corrects it.
 */
export const useDirection = (): LayoutDirection => {
  const ctx = useContext(ThemeContext);
  const system = useSyncExternalStore(ctx ? subscribeNone : watchDirection, getSystemDirection, serverDirection);
  return ctx?.dir ?? system;
};

/** The platform pickers behave as on: the provider's `platform`, or the one they run on. */
export const usePlatform = (): PlatformOS => useContext(ThemeContext)?.platform ?? Platform.OS;

const subscribeScheme = (onChange: () => void) => {
  const subscription = Appearance.addChangeListener(onChange);
  return () => subscription.remove();
};
const systemScheme = () => Appearance.getColorScheme();
const noScheme = () => null;

/**
 * The context's theme, or without a provider the bare one for the system's light or dark. Only a component outside every
 * provider listens to the system scheme: one listener per mounted component cost a long list ~80ms per re-render on the web.
 */
const useBase = (ctx: ThemeContextValue | null): Theme => {
  // The server has no system scheme: it renders light, and the client corrects it.
  const system = useSyncExternalStore(ctx ? subscribeNone : subscribeScheme, ctx ? noScheme : systemScheme, noScheme);
  return ctx?.resolved ?? (system === COLOR_SCHEME.dark ? darkTheme : lightTheme);
};

/**
 * Resolves the active theme: the light or dark theme, then the provider's overrides, then the component's. Every call without an
 * override returns the same object, so `createStyles` builds each sheet once.
 */
export const useTheme = (override?: DeepPartial<Theme>): Theme => {
  const base = useBase(useContext(ThemeContext));
  // A part handed its parent's resolved theme gets that same object back.
  return useMemo(() => (override === base ? base : withReadablePrimary(mergeTheme(base, override), override)), [base, override]);
};

interface ThemeScopeProps {
  theme?: DeepPartial<Theme>;
  colorScheme?: Exclude<ColorScheme, 'auto'>;
  children: ReactNode;
}

const bareScheme = (dark: boolean) => (dark ? darkTheme : lightTheme);

/**
 * Hands a component's theme override down to everything inside it, the way PatineProvider does: its parts and the app's
 * children then draw the same tokens without a `theme` prop. Renders no provider when there's nothing to change. `colorScheme` puts
 * what is inside in light or dark, whatever the app is in, with every override round it kept.
 */
export const ThemeScope = ({ theme: override, colorScheme, children }: ThemeScopeProps) => {
  const ctx = useContext(ThemeContext);
  const around = useTheme(override);
  const parent = ctx?.inScheme ?? bareScheme;
  const inScheme = useCallback(
    (dark: boolean) => {
      const base = parent(dark);
      return override ? withReadablePrimary(mergeTheme(base, override), override) : base;
    },
    [parent, override]
  );
  const other = colorScheme !== undefined && (colorScheme === COLOR_SCHEME.dark) !== around.dark;
  const resolved = useMemo(() => (other ? inScheme(!around.dark) : around), [other, inScheme, around]);
  const dir = useDirection();
  const value = useMemo<ThemeContextValue>(
    () => ({
      platform: ctx?.platform,
      labels: ctx?.labels ?? DEFAULT_LABELS,
      dir,
      resolved,
      inScheme,
    }),
    [ctx?.platform, ctx?.labels, dir, resolved, inScheme]
  );
  // Asked for a scheme it stays, even the one round it: were it to come later, everything inside would start again.
  if (!colorScheme && (!override || resolved === ctx?.resolved)) return children;
  return (
    <ThemeContext.Provider value={value}>
      {IS_WEB ? <WebDirection dir={value.dir}>{children}</WebDirection> : children}
    </ThemeContext.Provider>
  );
};
