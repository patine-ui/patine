---
name: type-and-spacing
description: Set typography, spacing and hierarchy for app and web screens. Use when choosing fonts or a type scale, when text looks too big, too small, cramped or flat, when spacing is uneven, or when asked to polish, tidy or align a layout. Gives a scale with sizes and line heights, how weights and fonts are used, a spacing system, numbers and text enlargement, and a checklist.
license: MIT
metadata:
  homepage: https://patine.dev
---

# Type and space

Most of an interface is text and the space around it. Get these two right and plain looks good.

## A scale

| Use | Size / line | Weight |
| --- | --- | --- |
| Caption, tab label | 11 to 12 / 16 | medium |
| Quiet text under a title | 13 to 14 / 18 to 20 | regular |
| **Body, rows, fields, buttons** | **16 to 17 / 22 to 24** | regular; medium for buttons |
| Section title | 19 to 20 / 25 | semibold |
| Screen title | 26 to 34 / 1.2 | bold |
| The one number a screen is about | 40 to 60 / 1.05 | semibold |

- Use **three or four sizes a screen**, from the scale. Sizes closer than 15% look like a mistake.
- Nothing under 11. A field's text at least **16**: under that, Safari on an iPhone zooms the page in.
- **Line height falls as size grows**: 1.5 for reading, 1.4 for body, 1.2 for titles, 1.05 for display.
- **Letter spacing**: none for body, a little tighter from 26 up (about 1 to 2%). iOS already spaces its own font by size: leave it alone there.
- Reading text is 45 to 75 characters a line.

## Weight and fonts

- Two weights do almost everything: regular and semibold. Never thin or light under 24.
- Raise importance **one way at a time**: size, or weight, or color. All three at once shouts.
- Use the system font unless the brand has one: it's fast, native, and supports every script. For character, change the **headings** and the large numbers, and keep the body plain.
- At most two families, each for one job. Load only the weights you use, and hold the first screen until they're there.
- Check that the font has what you need: accents, currency signs, tabular figures, and the scripts you ship in.

## Numbers

Tabular figures (`fontVariant: ['tabular-nums']`) wherever numbers stand in a column or change while you look: prices, timers, tables. Align them to the end of the column. Format with `Intl`, not by hand.

## Space

Steps of 4: **4, 8, 12, 16, 24, 32, 48, 64**. Nothing in between.

| Between | Space |
| --- | --- |
| An icon and its label | 8 |
| A title and the line under it | 4 |
| A field and the next | 16 to 24 |
| One group and the next | 24 to 32, at least twice the space inside a group |
| The content and the screen's sides, on a phone | 16 to 20, the same on every screen |
| Inside a card | 16 |

- **The space around a title belongs to what follows**: more above than below.
- The parent sets the gaps (`gap`), not the children's margins. Then they can't add up.
- Everything on a screen starts from **one or two vertical lines**. Count them: each extra one makes it look untidy.
- Center by eye: a play triangle sits a little to the right of the middle.
- Rows at least 44 high, 56 with a second line.

```tsx
// Wrong: sizes off the scale, margins that add up, odd numbers
<Text style={{ fontSize: 21, fontWeight: '300', marginBottom: 7 }}>Invoices</Text>
<Text style={{ fontSize: 15, marginTop: 5 }}>3 are late</Text>

// Right: two steps of the scale, and the parent owns the gap
<View style={{ gap: 4 }}>
  <Text style={type.title}>Invoices</Text>
  <Text style={type.quiet}>3 are late</Text>
</View>
```

## When people enlarge text

Many do. Text must grow to **twice its size** with nothing lost (WCAG 1.4.4).

- Never turn scaling off (`allowFontScaling={false}`). Cap only what is already very large, with `maxFontSizeMultiplier`.
- `minHeight`, not `height`. Rows with two things side by side stack when text is large.
- On the web, sizes in `rem`.

## Long and odd text

Try a name of 40 characters, a long German word, one letter, and nothing. Decide for each text whether it wraps or cuts. Cut (`numberOfLines={1}`) only what people can open in full. Never cut a price, an error or a button.

## Check your own work

- [ ] Four sizes and two or three weights at most on the screen.
- [ ] Every gap is on the scale, and groups are at least twice as far apart as what's in them.
- [ ] One or two starting lines at the leading edge.
- [ ] Body 16 or more, nothing under 11, titles tighter in line than body.
- [ ] Largest text setting: nothing cut, overlapped or out of reach.
- [ ] Prices and times don't jump when they change.

## With Patine

`Text` and `Heading` take `size` (`xs` to `hero`), `weight` and `font`; stacks take `gap` from `xs` (4) to `xl` (24). Set families once in `typography.fonts`. `font="numeric"` gives tabular figures.

## Sources

[Apple: Typography](https://developer.apple.com/design/human-interface-guidelines/typography) · [WCAG 2.2: resize text](https://www.w3.org/TR/WCAG22/#resize-text), [text spacing](https://www.w3.org/TR/WCAG22/#text-spacing) · [React Native: Text](https://reactnative.dev/docs/text). The scale and the spacing table are our own practice.
