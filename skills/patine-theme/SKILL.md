---
name: patine-theme
description: Give an app built with Patine UI (patine-ui) its own look from a brand color, a logo, a mood or a typeface. Use when starting an app with patine-ui, when it still has the default look, when someone names a brand color or says "make it ours", or when adding or fixing its dark mode, fonts, corners or springs. Ends with a theme file for light and dark whose contrast was measured.
license: MIT
metadata:
  homepage: https://patine.dev
---

# Theme a Patine app

One file holds the look: `theme.ts`, given to `PatineProvider`. Components read it, so nothing is styled one by one.

## 1. Find the brand

Look before you ask: `app.json` (`primaryColor`, the splash and icon colors), the logo in `assets/`, the web site's CSS. Nothing there? Pick one that suits what the app is for, say which and why in a sentence, and offer to change it: it's one line. Not blue unless blue says something here: it's what a generated app picks when it has no reason. Don't stop the work to ask.

Then the mood, from what the app is:

| Mood | Corners | For |
| --- | --- | --- |
| `calm` | soft | Health, home, travel, notes |
| `crisp` | small, tight spring | Money, work, dashboards, tools |
| `warm` | soft, an off-white page | Food, reading, craft, shops |
| `playful` | round, loose spring | Habits, games, learning, children |

## 2. Make it

With the `patine` MCP server, call `make_theme` with the color and the mood. It answers with the whole file, the contrast of each pair and what to look out for. Write the file as it is.

Without the server, start from this, and measure `onPrimary` on `primary` (4.5:1) yourself:

```ts
import type { PatineProviderProps } from 'patine-ui/core';

export const theme: PatineProviderProps['theme'] = {
  colors: { primary: '#0B6E4F', onPrimary: '#FFFFFF' },
  radius: { sm: 12, md: 16, lg: 24 },
};

export const darkTheme: PatineProviderProps['darkTheme'] = {
  colors: { primary: '#5CC79F', onPrimary: '#06140E' },
  radius: { sm: 12, md: 16, lg: 24 },
};
```

```tsx
<PatineProvider theme={theme} darkTheme={darkTheme}>
```

`theme` is only for light. What dark should share, a radius or a font, goes in both.

## 3. A typeface

It does more for the character than a second color. One family for `heading`, and leave `body` to the system font, unless the brand has its own.

```tsx
const [loaded] = useFonts({ Fraunces_600SemiBold }); // @expo-google-fonts/fraunces, with expo-font
// in both themes:
typography: { fonts: { heading: { regular: 'Fraunces_600SemiBold', semibold: 'Fraunces_600SemiBold', bold: 'Fraunces_600SemiBold' } } }
```

Hold the first screen until `loaded`. Ask before adding the packages if the project is strict about them. Fonts are per weight: each weight you use needs its own file.

## 4. Look at it

Open three screens in light and dark: one with a form, one with a list, one with a dialog.

## Rules

- **Never color, round or shadow a single component** to make it "more branded". Change the token.
- The brand goes on the main action and one more thing at most. Gray is what makes it show.
- A new color of your own (a category, a chart) is written once, in the theme file's neighbor, never in a screen. Series in charts take `theme.chart`.
- The app's own views read the theme too: `const { colors, radius } = useTheme()`.
- A choice between light and dark belongs in the app's state, and reaches `colorScheme` on the provider: `auto`, `light` or `dark`.

## Check your own work

- [ ] `primary` isn't the default, and the person has seen the color on a real screen.
- [ ] Every pair in `make_theme`'s table passes in light and dark. After a change by hand, measure again.
- [ ] No hex outside the theme: `npx -y @patine-ui/mcp check` reports none.
- [ ] The splash screen, status bar and app icon match.
- [ ] A dark screen has no white box, and a light one no gray text on gray.
