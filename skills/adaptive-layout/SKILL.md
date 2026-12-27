---
name: adaptive-layout
description: Lay out one React Native, Expo or web screen for phones, tablets, foldables and desktops. Use when building any screen that ships to more than phones, when something is stretched, cut off, hidden behind the keyboard, notch or home bar, or overflows sideways, or when asked for responsive, tablet, desktop, landscape or split view support. Gives breakpoints, what changes at each, safe area and keyboard rules, and a checklist.
license: MIT
metadata:
  homepage: https://patine.dev
---

# One screen, every window

Lay out for the **window**, not the device. A tablet in split view is a phone, a desktop window can be 360 wide, and both change while the app runs.

## Widths

| Window | Name | Navigation | Content |
| --- | --- | --- | --- |
| under 600 | compact | Bar at the bottom, 3 to 5 places | One column, 16 to 20 at the sides |
| 600 to 839 | medium | Rail at the side | One column up to 640 wide, centered; cards in 2 |
| 840 to 1199 | expanded | Rail or sidebar | Two panes: list and detail |
| 1200 and up | large | Sidebar | Two panes and air around them. Never one wide column |

These are Android's window classes, and they serve everywhere. Use as few as the screen needs: most need one switch, at 840.

**Check the height too.** A phone on its side can be 840 wide and under 480 high: two panes and a tall header don't fit. Under 480 high, drop large titles and pinned bars.

```tsx
// Wrong: decided once, by the device
const isTablet = Dimensions.get('window').width > 768 || Platform.isPad;

// Right: decided by the window, again whenever it changes
const { width, height } = useWindowDimensions();
const hasTwoPanes = width >= 840 && height >= 480;
```

## What to do with more room

Not bigger. In this order:

1. **Stop growing.** Reading text about 65 characters wide, near 640. Forms 480. A button never wider than its form.
2. **Show the next level beside this one**: the list and the open item, the picture and its words.
3. **Show more of the same**: a grid by the smallest useful width of a card (220 and up), not by a number of columns.
4. **Move, don't add.** The same actions, now in view rather than in a menu.

From two panes to one, keep what was open. Back to two, keep the selection; with none, open the first or say what will show there.

## Edges

- Pad for the **safe area**: top under the clock, bottom over the home bar, and **both sides** in landscape. Backgrounds and scrolling content run to the edge; text and controls don't.
- A list scrolls **behind** a bottom bar, with padding at its end so that the last row clears it.
- One element adds each inset. Two that both do is the usual cause of a double gap.
- On the web, `100dvh` rather than `100vh`, or the phone's address bar covers the bottom.

## Keyboard

- The field being typed in and the button that sends stay in view. Scroll the form; pin the button above the keyboard.
- iOS: `KeyboardAvoidingView` with `behavior="padding"`. Then try it on Android with the project's own settings: with edge-to-edge, recent versions no longer resize every window for you.
- `keyboardShouldPersistTaps="handled"` on the scroll view, or the first press only closes the keyboard.
- Test with the **smallest** phone you support, the keyboard open and the largest text.

## Make it flex

- `flex: 1` and `minWidth: 0` on the text in a row, so it wraps or cuts rather than pushing the icon out.
- Never a fixed height on something with text in it: use `minHeight`. Text can be twice as large.
- Pictures get an `aspectRatio`, so nothing jumps when they load.
- `start` and `end` rather than `left` and `right`, and it works in Arabic and Hebrew.
- A web page works at **320 wide without sideways scrolling** (WCAG 1.4.10). Tables, maps and code may scroll sideways inside themselves.

```tsx
// Wrong: 3 columns at 360 are about 100 wide each
<View style={{ width: '33%' }} />

// Right: as many as fit
const columns = Math.max(1, Math.floor((containerWidth + gap) / (220 + gap)));
```

## Pointer and keyboard

On a wide window people often have both. Hover shows that something can be pressed, never information that is nowhere else. Dialogs close with Escape, and Tab goes in reading order. Targets stay 44: many laptops have touch screens.

## Check your own work

- [ ] Look at **360, 600, 840 and 1440** wide, and at a phone on its side.
- [ ] Drag the window slowly from 1440 to 320. Nothing jumps, overlaps or is lost, and what was open stays open.
- [ ] Nothing sits under the notch, the home bar or the keyboard.
- [ ] At 1440, no line of text is over about 75 characters and no button spans the window.
- [ ] With text at twice its size, everything can still be read and reached.

## With Patine

`AppShell` picks the bar, rail or sidebar from one `nav`. `Container size="sm"` stops at 640; `Grid minColumnWidth={220}` fits columns. Overlays choose between a sheet and a popover by themselves. The screen's own safe areas are yours: `useSafeAreaInsets()`.

## Sources

[Android: window size classes](https://developer.android.com/develop/ui/compose/layouts/adaptive/use-window-size-classes) · [Apple: Layout](https://developer.apple.com/design/human-interface-guidelines/layout) · [WCAG 2.2: Reflow](https://www.w3.org/TR/WCAG22/#reflow) · [React Native: useWindowDimensions](https://reactnative.dev/docs/usewindowdimensions)
