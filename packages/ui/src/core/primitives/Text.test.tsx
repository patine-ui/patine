import { createElement } from 'react';
import { StyleSheet } from 'react-native';

import { render, screen } from '@testing-library/react-native';

import { MAX_FONT_SCALE } from '@/core/a11y/a11y.constants';
import { PatineProvider } from '@/core/theme/ThemeProvider';
import { darkTheme, lightTheme } from '@/core/theme/theme.constants';
import { Text } from './Text';

const styleOf = (text: string) => StyleSheet.flatten(screen.getByText(text).props.style);

describe('Text', () => {
  it('draws in the theme scale and color, with style on top', async () => {
    await render(
      <Text size="lg" weight="medium" color="textSecondary" style={{ letterSpacing: 1 }}>
        Hello
      </Text>
    );
    expect(styleOf('Hello')).toMatchObject({
      fontSize: lightTheme.typography.sizes.lg,
      fontWeight: lightTheme.typography.weights.medium,
      color: lightTheme.colors.textSecondary,
      letterSpacing: 1,
    });
  });

  it("follows the provider's color scheme", async () => {
    await render(
      <PatineProvider colorScheme="dark">
        <Text>Night</Text>
      </PatineProvider>
    );
    expect(styleOf('Night').color).toBe(darkTheme.colors.text);
  });

  it('inherits size, weight, font and color from an enclosing Text unless it sets its own', async () => {
    await render(
      <Text size="sm" color="textSecondary">
        Due <Text weight="semibold">today</Text> <Text color="danger">late</Text>
      </Text>
    );
    expect(styleOf('today')).toMatchObject({
      fontSize: lightTheme.typography.sizes.sm,
      fontWeight: lightTheme.typography.weights.semibold,
      color: lightTheme.colors.textSecondary,
    });
    expect(styleOf('late')).toMatchObject({
      fontSize: lightTheme.typography.sizes.sm,
      fontWeight: lightTheme.typography.weights.regular,
      color: lightTheme.colors.danger,
    });
  });

  it('caps font scaling so fixed-height controls keep their text, unless told otherwise', async () => {
    await render(
      <>
        <Text>Capped</Text>
        <Text maxFontSizeMultiplier={3}>Free</Text>
      </>
    );
    expect(screen.getByText('Capped').props.maxFontSizeMultiplier).toBe(MAX_FONT_SCALE);
    expect(screen.getByText('Free').props.maxFontSizeMultiplier).toBe(3);
  });

  it('adds nothing to a plain Text', async () => {
    await render(<Text>Plain</Text>);
    expect(Object.keys(styleOf('Plain')).sort()).toEqual(['color', 'fontSize', 'fontWeight']);
    expect(screen.getByText('Plain').props.role).toBeUndefined();
  });

  it('draws a variant, which any prop beats', async () => {
    await render(
      <>
        <Text variant="overline">Chapter</Text>
        <Text variant="overline" size="md" tracking="normal" transform="lowercase">
          Mine
        </Text>
        <Text variant="quote">Said</Text>
        <Text variant="code">pnpm</Text>
      </>
    );
    const { sizes, weights } = lightTheme.typography;
    expect(styleOf('Chapter')).toMatchObject({
      fontSize: sizes.xs,
      fontWeight: weights.semibold,
      color: lightTheme.colors.textSecondary,
      textTransform: 'uppercase',
      letterSpacing: 0.99,
    });
    expect(styleOf('Mine')).toMatchObject({ fontSize: sizes.md, textTransform: 'lowercase', letterSpacing: 0 });
    expect(styleOf('Said')).toMatchObject({ fontStyle: 'italic', borderStartWidth: 3, borderColor: lightTheme.colors.primary });
    expect(styleOf('pnpm')).toMatchObject({ fontFamily: 'Menlo', fontSize: sizes.md, backgroundColor: lightTheme.colors.fill });
  });

  it('sets italic, transform, leading, tracking and alignment, with style on top', async () => {
    await render(
      <Text italic transform="capitalize" leading="relaxed" tracking="tight" align="end" style={{ lineHeight: 30 }}>
        Set
      </Text>
    );
    expect(styleOf('Set')).toMatchObject({
      fontStyle: 'italic',
      textTransform: 'capitalize',
      letterSpacing: -0.4,
      textAlign: 'right',
      lineHeight: 30,
    });
  });

  it('keeps the lines, leading and tracking of the Text around it, by its own size', async () => {
    await render(
      <Text underline leading="normal" tracking="wide">
        Was{' '}
        <Text strikethrough size="lg">
          both
        </Text>{' '}
        <Text underline={false}>none</Text> <Text weight="bold">plain</Text>
      </Text>
    );
    const { lg } = lightTheme.typography.sizes;
    expect(styleOf('both')).toMatchObject({
      textDecorationLine: 'underline line-through',
      lineHeight: Math.round(lg * 1.4),
      letterSpacing: 0.57,
    });
    expect(styleOf('none').textDecorationLine).toBe('none');
    expect(styleOf('plain')).not.toHaveProperty('textDecorationLine');
  });

  it('marks words with a pen they read on, in any theme', async () => {
    await render(
      <>
        <Text highlight>Ours</Text>
        <PatineProvider theme={{ colors: { primary: '#1D4ED8', onPrimary: '#FFFFFF' } }}>
          <Text highlight>Blue</Text>
        </PatineProvider>
        <PatineProvider colorScheme="dark">
          <Text highlight>Night</Text>
        </PatineProvider>
        <Text highlight="danger">Cut</Text>
      </>
    );
    expect(styleOf('Ours').backgroundColor).toBe(lightTheme.colors.onPrimary);
    expect(styleOf('Blue').backgroundColor).toMatch(/^#1d4ed8/i);
    expect(styleOf('Night').backgroundColor).toBe(darkTheme.colors.primaryMuted);
    expect(styleOf('Cut').backgroundColor).toMatch(/^#b02c23/i);
  });

  it('asks iOS to keep the last word company', async () => {
    await render(<Text wrap="pretty">Lines</Text>);
    expect(screen.getByText('Lines').props.lineBreakStrategyIOS).toBe('push-out');
  });

  it('starts at the layout start on the web whatever the script, with style on top', async () => {
    // The web branch is picked when core.styles loads, so load Text afresh as if on the web.
    let WebText: typeof Text = Text;
    let WebProvider: typeof PatineProvider = PatineProvider;
    const react = jest.requireActual('react');
    jest.isolateModules(() => {
      jest.doMock('react', () => react);
      const rn: typeof import('react-native') = require('react-native');
      jest
        .spyOn(rn.Platform, 'select')
        .mockImplementation((spec: { web?: unknown; default?: unknown }) => ('web' in spec ? spec.web : spec.default));
      WebText = require('./Text').Text;
      WebProvider = require('@/core/theme/ThemeProvider').PatineProvider;
    });
    await render(
      <WebProvider dir="rtl">
        {createElement(WebText, null, 'Revolut')}
        {createElement(WebText, { style: { textAlign: 'center' } }, 'Centred')}
      </WebProvider>
    );
    expect(styleOf('Revolut').textAlign).toBe('right');
    expect(styleOf('Centred').textAlign).toBe('center');
  });

  it("drops the web's paragraph on a phone, which has no such role, and keeps the ones it has", async () => {
    await render(
      <>
        <Text role="paragraph">Words</Text>
        <Text role="note">Noted</Text>
      </>
    );
    expect(screen.getByText('Words').props).not.toHaveProperty('role');
    expect(screen.getByText('Noted').props.role).toBe('note');
  });
});
