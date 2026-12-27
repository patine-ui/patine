import type { ReactNode } from 'react';
import { Platform } from 'react-native';

import { renderHook } from '@testing-library/react-native';

import { DEFAULT_LABELS } from './labels.constants';
import { PatineProvider, ThemeScope, useDirection, useLabels, usePlatform, useTheme } from './ThemeProvider';
import { darkTheme, lightTheme } from './theme.constants';
import type { PatineProviderProps } from './theme.types';

const inProvider = (props: Omit<PatineProviderProps, 'children'>) => ({
  wrapper: ({ children }: { children: ReactNode }) => <PatineProvider {...props}>{children}</PatineProvider>,
});

describe('usePlatform', () => {
  it("returns the provider's platform, or the one it runs on", async () => {
    expect((await renderHook(() => usePlatform())).result.current).toBe(Platform.OS);
    expect((await renderHook(() => usePlatform(), inProvider({ platform: 'android' }))).result.current).toBe('android');
  });
});

describe('useTheme', () => {
  it('draws the Patine look on every platform, with or without a provider', async () => {
    const bare = await renderHook(() => useTheme());
    expect(bare.result.current).toEqual(lightTheme);
    for (const platform of ['ios', 'android', 'web'] as const) {
      const { result } = await renderHook(() => useTheme(), inProvider({ platform }));
      expect(result.current).toEqual(lightTheme);
    }
  });

  it('lets the provider override one shadow level and keep the rest', async () => {
    const { result } = await renderHook(() => useTheme(), inProvider({ theme: { shadows: { md: 'none' } } }));
    expect(result.current.shadows.md).toBe('none');
    expect(result.current.shadows.lg).toBe(lightTheme.shadows.lg);
  });

  it("lays a component's override over the provider's", async () => {
    const theme = { radius: { sheet: 4 } };
    const { result } = await renderHook(() => useTheme({ radius: { sm: 2 } }), inProvider({ theme }));
    expect(result.current.radius).toMatchObject({ sheet: 4, sm: 2, md: lightTheme.radius.md });
  });
});

describe('resolving the theme once', () => {
  it('gives every instance the same theme object, with or without a provider', async () => {
    const bare = await renderHook(() => [useTheme(), useTheme()]);
    expect(bare.result.current[0]).toBe(bare.result.current[1]);
    const provided = await renderHook(() => [useTheme(), useTheme()], inProvider({ theme: { colors: { primary: '#f00' } } }));
    expect(provided.result.current[0]).toBe(provided.result.current[1]);
  });

  it("hands a part its parent's resolved theme back unchanged", async () => {
    const { result } = await renderHook(() => {
      const parent = useTheme();
      return [parent, useTheme(parent)];
    });
    expect(result.current[1]).toBe(result.current[0]);
  });

  it('still merges an override per instance', async () => {
    const theme = { colors: { primary: '#f00' } };
    const { result } = await renderHook(() => [useTheme(), useTheme(theme)]);
    expect(result.current[1]?.colors.primary).toBe('#f00');
    expect(result.current[0]?.colors.primary).not.toBe('#f00');
  });
});

describe('ThemeScope', () => {
  const scoped = (override: Parameters<typeof ThemeScope>[0]['theme']) => ({
    wrapper: ({ children }: { children: ReactNode }) => (
      <PatineProvider theme={{ radius: { sm: 2 } }}>
        <ThemeScope theme={override}>{children}</ThemeScope>
      </PatineProvider>
    ),
  });

  it("hands a component's tokens down to everything inside it", async () => {
    const { result } = await renderHook(() => useTheme(), scoped({ colors: { primary: '#f00' } }));
    expect(result.current.colors.primary).toBe('#f00');
    expect(result.current.radius.sm).toBe(2);
  });

  it("keeps the scope's tokens when a child overrides others", async () => {
    const { result } = await renderHook(() => useTheme({ radius: { md: 4 } }), scoped({ colors: { primary: '#f00' } }));
    expect(result.current.colors.primary).toBe('#f00');
    expect(result.current.radius.md).toBe(4);
  });

  it('changes nothing without an override', async () => {
    const outside = await renderHook(() => useTheme(), inProvider({ theme: { radius: { sm: 2 } } }));
    const inside = await renderHook(() => useTheme(), scoped(undefined));
    expect(inside.result.current).toEqual(outside.result.current);
  });
});

describe('a scope in a scheme of its own', () => {
  it('is dark in a light app, and light in a dark one, with every override round it kept', async () => {
    const theme = { colors: { primary: '#123456' } };
    const darkOwn = { colors: { primary: '#abcdef' } };
    const within =
      (outside: 'light' | 'dark', inside: 'light' | 'dark') =>
      ({ children }: { children: ReactNode }) => (
        <PatineProvider colorScheme={outside} theme={theme} darkTheme={darkOwn}>
          <ThemeScope theme={{ radius: { md: 3 } }}>
            <ThemeScope colorScheme={inside} theme={{ radius: { sm: 1 } }}>
              {children}
            </ThemeScope>
          </ThemeScope>
        </PatineProvider>
      );
    for (const outside of ['light', 'dark'] as const) {
      const dark = (await renderHook(() => useTheme(), { wrapper: within(outside, 'dark') })).result.current;
      expect(dark).toMatchObject({ dark: true, radius: { md: 3, sm: 1 }, colors: { primary: '#abcdef' } });
      expect(dark.colors.background).toBe(darkTheme.colors.background);
      const light = (await renderHook(() => useTheme(), { wrapper: within(outside, 'light') })).result.current;
      expect(light).toMatchObject({ dark: false, radius: { md: 3, sm: 1 }, colors: { primary: '#123456' } });
      expect(light.colors.background).toBe(lightTheme.colors.background);
    }
  });

  it('works without a provider', async () => {
    const wrapper = ({ children }: { children: ReactNode }) => <ThemeScope colorScheme="dark">{children}</ThemeScope>;
    expect((await renderHook(() => useTheme(), { wrapper })).result.current).toBe(darkTheme);
  });
});

describe('useLabels', () => {
  it('gives the English defaults without a provider', async () => {
    const { result } = await renderHook(() => useLabels());
    expect(result.current).toBe(DEFAULT_LABELS);
  });

  it("lays the provider's translations over the defaults, nested groups included", async () => {
    const { result } = await renderHook(() => useLabels(), inProvider({ labels: { close: 'Fermer', pagination: { next: 'Suivant' } } }));
    expect(result.current.close).toBe('Fermer');
    expect(result.current.pagination.next).toBe('Suivant');
    expect(result.current.pagination.previous).toBe(DEFAULT_LABELS.pagination.previous);
    expect(result.current.pagination.page(2)).toBe('Page 2');
  });
});

describe('useDirection', () => {
  it("follows the app's own direction, and the provider's `dir` over it", async () => {
    expect((await renderHook(() => useDirection())).result.current).toBe('ltr');
    expect((await renderHook(() => useDirection(), inProvider({ dir: 'rtl' }))).result.current).toBe('rtl');
  });
});

describe('palette tokens', () => {
  it('has the media, scrim, knob, rating and divider colours in light and dark', async () => {
    for (const colorScheme of ['light', 'dark'] as const) {
      const { result } = await renderHook(() => useTheme(), inProvider({ colorScheme }));
      const { media, onMedia, scrim, knob, rating, fillDivider } = result.current.colors;
      expect([media, onMedia, scrim, knob, rating, fillDivider].every(Boolean)).toBe(true);
    }
  });
});

describe('chart palette', () => {
  it('has eight distinct colours per scheme, tuned differently for light and dark', () => {
    expect(new Set(lightTheme.chart).size).toBe(8);
    expect(new Set(darkTheme.chart).size).toBe(8);
    expect(lightTheme.chart.some((color, i) => color !== darkTheme.chart[i])).toBe(true);
  });
});
