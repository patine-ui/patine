---
name: color-and-dark-mode
description: Choose colors and build light and dark themes for an app or website. Use when making a palette or theme from a brand color or logo, adding dark mode, picking chart or status colors, or when colors look muddy, washed out, too loud or hard to read. Gives roles instead of color names, how much of each, contrast numbers, how dark mode differs from inverted, and a checklist.
license: MIT
metadata:
  homepage: https://patine.dev
---

# Color with a job

Name colors by what they do, and use the names. A hex in a component is a color that dark mode, a rebrand and high contrast will all miss.

## The roles

| Role | Light | Dark |
| --- | --- | --- |
| `background`, the page | white or nearly | nearly black, not `#000` |
| `surface`, behind groups | a step darker | a step lighter |
| `sheet`, what floats | white | another step lighter |
| `text` | nearly black | nearly white |
| `textSecondary` | 4.5:1 on **every** surface | same |
| `primary`, `onPrimary` | the brand, and what reads on it | lifted until it shows |
| `border` | text at 8 to 10% | text at 10% |
| `outline`, edges of controls | 3:1 | 3:1 |
| `danger`, `success`, `warning` | darker | lighter |

That is enough for most apps. Add a role when two things must be able to change separately, not when you want another shade.

## How much

- Mostly neutral, text next, the brand least. The brand marks what to press, and the one thing the screen is about.
- Count the brand-colored things on a screen: past three, take some back. If everything is in the brand color, nothing is.
- Or give the brand **one whole area**: a full card, a full header. A lot in one place works; a little everywhere doesn't.
- Tint the grays toward the brand (in OKLCH, a chroma of 0.004 to 0.015). Pure gray beside a warm brand looks dirty.
- Status colors only for status. With a red brand, a destructive button must also say what it destroys.

## Contrast

| What | At least |
| --- | --- |
| Text | 4.5:1 |
| Large text: 24 px and up, or 19 px bold | 3:1 |
| Edges of fields and checkboxes, icons that mean something, focus rings | 3:1 |
| Long reading, small text | aim for 7:1 |
| Disabled | no rule, but people should be able to tell what it is |

- Write the file first, then measure it, and correct what fails. Can't run anything here? Keep the file, and say that its contrast isn't measured yet: a number worked out in your head is a guess, in a comment too.
- Don't judge by eye, above all gray on gray, white on yellow, orange, green or sky blue, and text on photos.
- **Placeholder text is text**: 4.5:1.
- Text on a photo gets a scrim. Measure over the lightest part of the picture.
- When white on the brand fails, use dark text on it. Don't darken the brand until nobody knows it.
- **Never color alone**: add a word, an icon or a shape. Many people don't tell red from green.

## Dark mode is not inverted

- **Closer is lighter.** Light mode shows height with shadows. Shadows vanish on black, so each layer up is a step lighter, plus a hairline.
- Start near `#0A0A0B` to `#161618`. On pure black, white text glares and there's no room for a darker step.
- Text nearly white, about `#F2F2F2`.
- **Less chroma, more lightness.** A blue that is strong on white is dim on black: lift it until it has 4.5:1.
- Dim pure white pictures a little, and give logos with dark letters a version for dark.
- Follow the system by default. If you offer a choice, make it three: automatic, light, dark. Make it change the whole app.

## Make shades in OKLCH

HSL's lightness misleads: yellow at 50% looks far brighter than blue at 50%. In OKLCH the same L looks about as light in every hue, and blue doesn't turn violet as it gets lighter. Keep the hue, move L, and lower the chroma toward the ends.

```css
--brand: oklch(0.52 0.21 265);
--brand-hover: oklch(0.47 0.21 265);
--brand-soft: oklch(0.96 0.02 265);
```

In React Native, work the hex out once and keep that in the theme.

## Wrong and right

```tsx
// Wrong: a light gray card in dark mode, quiet text nobody can read, red as the only sign
<View style={{ backgroundColor: '#f5f5f5' }}>
  <Text style={{ color: '#aaa' }}>Card ending 4242</Text>
  <Text style={{ color: 'red' }}>4242</Text>
</View>

// Right
<View style={{ backgroundColor: colors.surface }}>
  <Text style={{ color: colors.textSecondary }}>Card ending 4242</Text>
  <Text style={{ color: colors.danger }}>Declined. Try another card</Text>
</View>
```

## Charts

At most 5 or 6 series, told apart by lightness as well as hue, and labeled directly where they fit. The same thing has the same color on every chart. Up isn't always green: more refunds is bad.

## Check your own work

- [ ] No hex outside the theme file.
- [ ] Every pair of text and its ground measured, in both modes, on `surface` and `sheet` too.
- [ ] Turn the screen to grayscale. The main button and every status can still be told.
- [ ] In dark mode, each layer is lighter than the one under it, and no white box is left.
- [ ] Switch modes with the app open: everything changes, also the status bar and the keyboard.

## With Patine

`make_theme` with the brand color writes both themes and lists these contrasts, measured. Charts take `theme.chart`, tuned from a palette made for color blindness.

## Sources

[WCAG 2.2: contrast](https://www.w3.org/TR/WCAG22/#contrast-minimum) · [Apple: Dark Mode](https://developer.apple.com/design/human-interface-guidelines/dark-mode) · [Oklab](https://bottosson.github.io/posts/oklab/)
