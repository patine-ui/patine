import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { fireEvent, render, screen } from '@testing-library/react-native';

import * as core from '@/core';
import { MAX_FONT_SCALE } from '@/core/a11y/a11y.constants';
import { SELECTION_OPACITY, SHOWS_SCROLL_INDICATOR } from '@/core/core.constants';
import { contrastOf, mixColors } from '@/core/theme/kit.utils';
import { PatineProvider } from '@/core/theme/ThemeProvider';
import { darkTheme, lightTheme } from '@/core/theme/theme.constants';
import { fade } from '@/core/utils/color.utils';
import { Input } from './Input';
import { Portal, PortalHost } from './Portal';
import { Scroll } from './Scroll';
import { Slot } from './Slot';
import { Span } from './Span';
import { Touchable } from './Touchable';
import { VirtualList } from './VirtualList';
import { VisuallyHidden } from './VisuallyHidden';

describe('VisuallyHidden', () => {
  it('stays readable while taking no space', async () => {
    await render(<VisuallyHidden>Unread messages</VisuallyHidden>);
    expect(screen.getByText('Unread messages')).toHaveStyle({ position: 'absolute', width: 1, height: 1 });
  });
});

describe('Slot', () => {
  it('passes its props to the child and runs both press handlers', async () => {
    const slotPress = jest.fn();
    const childPress = jest.fn();
    await render(
      <Slot role="link" onPress={slotPress}>
        <Pressable testID="child" onPress={childPress}>
          <Text>Open</Text>
        </Pressable>
      </Slot>
    );
    fireEvent.press(screen.getByTestId('child'));
    expect(childPress).toHaveBeenCalled();
    expect(slotPress).toHaveBeenCalled();
    expect(screen.getByRole('link')).toBeTruthy();
  });
});

const PortalApp = ({ open }: { open: boolean }) => (
  <PortalHost>
    <View testID="app">
      {open ? (
        <Portal>
          <Text>Overlay</Text>
        </Portal>
      ) : null}
    </View>
  </PortalHost>
);

describe('Portal', () => {
  it('draws its children in the host, after the app, and removes them on unmount', async () => {
    await render(<PortalApp open />);
    expect(screen.getByTestId('app').children).toHaveLength(0);
    expect(screen.getByText('Overlay')).toBeTruthy();
    await screen.rerender(<PortalApp open={false} />);
    expect(screen.queryByText('Overlay')).toBeNull();
  });

  it('draws in place without a host', async () => {
    await render(
      <Portal>
        <Text>Inline</Text>
      </Portal>
    );
    expect(screen.getByText('Inline')).toBeTruthy();
  });
});

describe('Input', () => {
  it('draws in the theme, with a secondary placeholder, a primary caret and capped font scaling', async () => {
    await render(<Input placeholder="Name" style={{ letterSpacing: 1 }} />);
    const input = screen.getByPlaceholderText('Name');
    expect(input.props.placeholderTextColor).toBe(lightTheme.colors.textSecondary);
    expect(input.props.selectionColor).toBe(lightTheme.colors.primary);
    expect(input.props.cursorColor).toBe(lightTheme.colors.primary);
    expect(input.props.maxFontSizeMultiplier).toBe(MAX_FONT_SCALE);
    expect(input).toHaveStyle({ fontSize: lightTheme.typography.sizes.md, color: lightTheme.colors.text, letterSpacing: 1 });
  });

  it.each([lightTheme, darkTheme])('keeps selected text readable on Android, where the color is a solid fill', async (theme) => {
    const os = jest.replaceProperty(Platform, 'OS', 'android');
    const { primary, background, text } = theme.colors;
    await render(<Input placeholder="Name" theme={theme} />);
    const { selectionColor, selectionHandleColor, cursorColor } = screen.getByPlaceholderText('Name').props;
    expect(selectionColor).toBe(fade(primary, SELECTION_OPACITY));
    expect([selectionHandleColor, cursorColor]).toEqual([primary, primary]);
    const behind = mixColors(background, primary, SELECTION_OPACITY);
    expect(contrastOf(text, behind)).toBeGreaterThan(4.5);
    os.restore();
  });

  it('thins a solid color of the caller there too, and leaves one that is see-through', async () => {
    const os = jest.replaceProperty(Platform, 'OS', 'android');
    const { rerender } = await render(<Input placeholder="Name" selectionColor="#112233" />);
    expect(screen.getByPlaceholderText('Name').props.selectionColor).toBe(fade('#112233', SELECTION_OPACITY));
    await rerender(<Input placeholder="Name" selectionColor="rgba(0, 0, 0, 0.01)" />);
    expect(screen.getByPlaceholderText('Name').props.selectionColor).toBe('rgba(0, 0, 0, 0.01)');
    os.restore();
  });

  it('gives the handles the color a caller selects with', async () => {
    await render(<Input placeholder="Code" selectionColor="transparent" />);
    expect(screen.getByPlaceholderText('Code').props.selectionHandleColor).toBe('transparent');
  });

  it('lets the caller change any default', async () => {
    await render(<Input placeholder="Code" size="xl" placeholderTextColor="#123" />);
    const input = screen.getByPlaceholderText('Code');
    expect(input.props.placeholderTextColor).toBe('#123');
    expect(input).toHaveStyle({ fontSize: lightTheme.typography.sizes.xl });
  });

  it("takes the theme's line height only for many lines, as iOS sinks a single one by it", async () => {
    const theme = { typography: { lineHeights: { md: 24 } } };
    await render(
      <PatineProvider theme={theme}>
        <Input placeholder="Email" />
        <Input placeholder="Notes" multiline />
      </PatineProvider>
    );
    expect(StyleSheet.flatten(screen.getByPlaceholderText('Email').props.style).lineHeight).toBeUndefined();
    expect(screen.getByPlaceholderText('Notes')).toHaveStyle({ lineHeight: 24 });
  });

  it("starts at the right in a right-to-left layout, where a phone would go by the app's language", async () => {
    await render(
      <PatineProvider dir="rtl">
        <Input placeholder="Search" />
        <Input placeholder="Code" style={{ textAlign: 'center' }} />
      </PatineProvider>
    );
    expect(screen.getByPlaceholderText('Search')).toHaveStyle({ textAlign: 'right' });
    expect(screen.getByPlaceholderText('Code')).toHaveStyle({ textAlign: 'center' });
  });
});

describe('Scroll', () => {
  it('centres a capped column inside its content, not as the content iOS would move to the right edge', async () => {
    const column = { maxWidth: 440, alignSelf: 'center' } as const;
    await render(
      <Scroll testID="scroll" contentContainerStyle={column}>
        <View testID="child" />
      </Scroll>
    );
    expect(screen.getByTestId('scroll').props.contentContainerStyle).not.toMatchObject(column);
    expect(screen.getByTestId('child').parent?.props.style).toMatchObject(column);
  });

  it('keeps taps while the keyboard is up and hides the track where the platform says', async () => {
    await render(<Scroll testID="scroll" />);
    const scroll = screen.getByTestId('scroll');
    expect(scroll.props.keyboardShouldPersistTaps).toBe('handled');
    expect(scroll.props.showsVerticalScrollIndicator).toBe(SHOWS_SCROLL_INDICATOR);
  });
});

describe('VirtualList', () => {
  it('renders its rows with the same defaults as Scroll', async () => {
    await render(
      <VirtualList testID="list" data={['a', 'b']} keyExtractor={(item) => item} renderItem={({ item }) => <Text>{item}</Text>} />
    );
    expect(screen.getByText('b')).toBeTruthy();
    const list = screen.getByTestId('list');
    expect(list.props.keyboardShouldPersistTaps).toBe('handled');
    expect(list.props.showsVerticalScrollIndicator).toBe(SHOWS_SCROLL_INDICATOR);
  });
});

describe('patine-ui/core exports', () => {
  it('offers Touchable and createStyles to apps and Pro', () => {
    expect(core.Touchable).toBe(Touchable);
    expect(typeof core.createStyles).toBe('function');
  });
});

describe('Span', () => {
  it('adds no style of its own and caps font scaling', async () => {
    await render(<Span>Bold</Span>);
    const span = screen.getByText('Bold');
    expect(span.props.style).toBeUndefined();
    expect(span.props.maxFontSizeMultiplier).toBe(MAX_FONT_SCALE);
  });
});
