# AGENTS.md

Guidance for AI coding agents working in this repository. (To *use* the library in an app, read the API docs instead.)

## Project

`patine-ui` (working name): a cross-platform UI component library for React Native, Expo and React Native Web. One codebase for iOS, Android and the web. **Two peers, nothing else**: `react-native-reanimated` and `react-native-gesture-handler`, which Expo's default template and Expo Go already carry, so motion follows the finger, can be interrupted, and feels the same in the free core and in Pro. No Skia, no other dependency and no native module of our own in the free core: it still runs in Expo Go and the browser. (Until 1.0 lands, older components still animate with React Native's `Animated`; they move over one by one.)

**Patine is a premium library: quality, not quantity.** Everything that leaves this repo is finished: designed, accessible, fast and checked on what it claims to support. A smaller set of excellent components beats a long list of average ones; when the two pull apart, cut scope, never the finish. "Good enough" is not done.

**Premium, and alive.** In an age where code is cheap to generate, Patine sells because it is special: nothing here may look or
feel generated. Every component moves and answers the hand: press feel, springs, motion that follows the finger, and sound and
haptics where they belong, so a free button gives the same experience as a signature piece. Intuitive to use, a pleasure to
build with (the API, the types, the errors, the docs, the agent tooling), and fast: performance is part of the design. When a
component cannot reach that level by small changes, rebuild it.

pnpm monorepo:

- `packages/ui/`: the library, published as `patine-ui`
- `packages/icons/`: the free starter icons, published as `@patine-ui/icons`. Its own package because it needs `react-native-svg` (a peer); the glyphs are copied from Pro by `pnpm --filter @patine-ui/icons icons`, never edited by hand
- `packages/mcp/`: the MCP server, published as `@patine-ui/mcp`
- `packages/cli/`: `login`, `add` and `list` for the Pro registry, published as `@patine-ui/cli`. Plain JavaScript with no dependency
- `apps/example/`: Expo app for contributors that renders the library source. `apps/example/src/catalog/` lists every component page and its prop playgrounds.

New packages go in `packages/`, new apps in `apps/`. Tooling (Biome, Jest, TypeScript, lefthook) lives at the root and covers every package.

The docs site (patine.dev) and Patine Pro are a separate private repo. On the maintainer's machine it sits in `private/` (gitignored here) and has its own `private/AGENTS.md`; read it when that folder exists. Nothing in this repo may import from `private/`.

## Concept: one look, each platform's behaviour

Patine is one finished design that runs everywhere. **The look is the same on every platform; the behaviour always follows the platform.**

- **Look.** Refined and calm, with the theme's primary, soft radii, hairline borders, low layered shadows, and every touch target at least 44pt. It must read as its own look, not as a website on a phone. Apps change it through the theme; there is no `design` prop and no iOS, Material or web skin.
- **Behaviour** (sheet or dropdown, insets, dragging, keyboard and focus on the web) follows the *platform* (`usePlatform`). That's what lets the Patine design feel native without looking native.

A component's sizes and tokens live in plain constants in its folder's `*.constants.ts` (`BUTTON_LOOK`, `CARD_LOOK`…).

## Commands

| Command | Use |
|---|---|
| `pnpm install` | Install everything, including the git hooks |
| `pnpm test` | Jest + React Native Testing Library |
| `pnpm lint` | `exports` check + Biome: lint, format and import order |
| `pnpm format` | Autofix lint and formatting |
| `pnpm typecheck` | TypeScript, including tests, and `scripts/check-worklets.js`: every function called on the UI thread is a worklet |
| `pnpm build` | Compile to `lib/` |
| `pnpm sync:exports` | Regenerate `package.json` `exports` after adding or moving a component folder |
| `pnpm web` | Example app in the browser |

Run `pnpm lint && pnpm typecheck && pnpm test` before you finish.

## Structure

`packages/ui/src/` is grouped by category, then one folder per component family:

```
src/
  core/        primitives (the only place that imports React Native views), a11y (constants, utils, focus hooks),
               theme (provider, ThemeScope, labels, createStyles), animation (every animation and reduce motion),
               feedback (sound and haptics by name), components (internal composites: ChoiceRow, SpinRing…), hooks, utils
  foundations/ text (Text, Heading), layout (Box, Grid, Center…), stack (Stack, HStack, VStack), separator
  display/     accordion, avatar, badge, card, carousel, collapsible, descriptions, image, kbd, list, odometer, pill,
               qrcode, sortable, stat, swipeable, table
  feedback/    alert, completion, empty, progress, skeleton, spinner, toast
  navigation/  appshell, breadcrumbs, header, pagination, steps, tabbar, tabs
  actions/     button, iconbutton
  overlays/    sheet (bottom sheets, dropdowns, fields), action (action sheet, menu), dialog, lightbox, modal, popover, tooltip
  inputs/      checkbox, combobox, field, otp, radio, rating, segmented, select, signature, slider, switch, tags, textfield
  pickers/     wheel, time, duration, date, datetime, month, calendar, color, emoji, country, language, timezone
  ai/          chat, suggestions, toolcall, typing
```

Imports flow one way: feature → `overlays/sheet` → `core`. `index.ts` exists only in component folders (the public subpaths); everywhere else, import the file itself (`@/core/primitives/Text`), no barrels.

Code we show imports from the root (`patine-ui`); `patine-ui/babel` rewrites it to subpaths in an app, from `babel/names.json` (`pnpm sync:exports`). Pro source, blocks and registry items import subpaths, so a buyer needs no plugin.

Every component folder is also a public subpath, **flat**: `patine-ui/<folder>` (`patine-ui/date`), whatever category it sits in. `packages/ui/scripts/sync-exports.js` writes the `exports` map; folder names must be unique across categories. Renaming a folder is a breaking change; moving it to another category is not.

Every component folder has the same layout:

- `<Component>.tsx` and `components/`: render only, no inline logic
- `hooks/`: state and event handling
- `<feature>.utils.ts`: pure logic, with `<feature>.utils.test.ts` next to it
- `<feature>.types.ts`, `<feature>.constants.ts` (including the component's look), `<feature>.styles.ts`
- `index.ts`: the folder's public API

## Code style

- **Arrow functions only**: `export const fn = () =>`, never `function`. Biome enforces it (`useArrowFunction` + `lint/arrow-functions-only.grit`). Generic components in `.tsx` need `<T,>`.
- Biome is the only linter and formatter. No ESLint or Prettier.
- A returned object with two or more properties goes one property per line. A Biome plugin enforces this, and `pnpm format` fixes it.
- Three import blocks separated by a blank line: React and React Native, other packages, then our own code.
- **Imports across folders use the `@/` alias** (`@/core/theme/ThemeProvider` is `packages/ui/src/core/theme/ThemeProvider`); same-folder imports stay `./x`. A Biome rule (`lint/alias-imports.grit`) blocks `../`. The build rewrites `@/` to relative paths with `tsc-alias`, and apps resolve the compiled `lib/`, so the published package has no aliases.
- **Animations live in `core/animation` only.** Components ask for one by name: `useAnimatedTo`, `useAnimatedToggle`, `usePresence`, `usePulse`, `useBlink`, or `timing`/`spring` from `@/core/animation`. They never call `Animated.timing`, `loop`, `sequence` or `parallel` themselves (`lint/animations-in-core.grit` blocks it). A new kind of motion is added there as a named hook. Everything there respects the OS reduce-motion setting.
- Tests sit next to the file they test. New utils and hooks come with tests. A test that depends on the current date pins it.
- Dates are local time. Compare and serialize calendar days with `toDateKey`, never `toISOString()`.
- `onValueChange` fires for user changes only. Changing `value` programmatically must not call it.
- API names follow shadcn/ui and Radix where they exist (`variant`, `size`, `checked` + `onCheckedChange`, `value` + `onValueChange`, `RadioGroup` + `RadioGroupItem`), so agents that know shadcn already know Patine.
- **Fixed slots are props on the root**: `title`, `description`, `icon`, `action` (one node at the header's end), `footer`, `trigger`, and `items` / `options` for repeated rows; `children` is the body. The shadcn parts (`CardHeader`, `DialogContent`…) stay exported for layouts the props can't draw, and a text slot is never available only as a part. Docs, playgrounds and README write the props; the parts appear in `## Anatomy` and in examples the props can't express.
- **Platform**: `usePlatform()` for behaviour, `IS_WEB` only for "does a DOM API exist", never raw `Platform.OS`.
- Accessibility is part of done: a role, a label, state (`selected`, `checked`, `expanded`, `disabled`), keyboard support on the web, 44pt touch targets, and `reduce motion` respected. `Touchable` already gives the focus ring, the disabled state and the 44pt target; `Text` caps font scaling at `MAX_FONT_SCALE`.

### One way to do each thing

| Need | Use |
|---|---|
| A box | `View` from `@/core/primitives/View` |
| Text | `Text` from `@/core/primitives/Text` (`size` / `weight` / `color` tokens) |
| Anything pressable | `Touchable` (`role` required; focus ring, disabled and 44pt built in; `href` makes it a real link on the web) |
| Backdrops, drag handles, gesture surfaces | `Pressable` from `@/core/primitives/View` |
| A button that acts | `Button` with a `startIcon` that says what it does: never a plain box with a word, never a hand-drawn one. Words alone for `ghost` and `link`, or on purpose |
| Text entry | `Input` |
| Scrolling / long lists | `Scroll` / `VirtualList` |
| Motion | `core/animation` hooks, rendered with `AnimatedView` / `AnimatedText` |
| Sounds and haptics | `giveFeedback` / `giveTick` / `giveStep` from `useFeedback()` in `@/core/feedback/FeedbackScope`, so a `FeedbackScope` counts |
| Static styles | `StyleSheet.create` in `*.styles.ts` |
| Theme styles | `createStyles` in `*.styles.ts` |
| Row, center, fill, gap, hairline | `cs` / `commonStyles(theme)` from `@/core/core.styles` |
| Colors | Theme tokens only (`theme.colors.*`); fixed data colors live in the allowlisted `*.constants.ts` |
| Chart series / colors over media | `theme.chart[i % theme.chart.length]` / `theme.colors.media`, `onMedia`, `onMediaMuted`, `scrim`, `mediaTrack` |
| A component's sizes and tokens | a plain `*_LOOK` constant in `*.constants.ts` |
| A component's parts | `<ThemeScope theme={themeOverride}>`, not a `theme` prop passed down |
| Accessibility props | `role` + `aria-*`, never `accessibility*` on views |
| Screen-reader announcement | `announce()` |
| User-facing default text | `useLabels()` (keys in `DEFAULT_LABELS`) |
| Right to left | `useDirection()` + logical `start` / `end` |
| Public style overrides | `style` (root) + `styles.<slot>` |

Lint rules hold this: `lint/primitives-only.grit` (no React Native views outside `core/primitives` and `core/animation`), `lint/styles-in-stylesheets.grit` (no object literals in `style=`), `lint/aria-props.grit` (no `accessibility*` props on views and primitives), `lint/colors-from-theme.grit` (no hex, `rgb()` or `hsl()` outside the theme).

## Docs stay in sync

When a change affects what users see or call (a new component, prop, default, behavior or design), update in the same PR:

- `apps/example/src/catalog/`: a new component page and its prop playground. The docs sidebar, each docs page's playground and the example app's drawer are built from it.
- `README.md`.
- `skills/patine-react-native-ui/`: run `pnpm --filter @patine-ui/mcp skill` after a component or a prop is added, renamed or removed. It writes the references from the types; a test fails until you do. The rules in `SKILL.md` are written by hand.
- SEO: `description` and `keywords` in `package.json`, and `context7.json`.
- The docs site, in the private repo: its `AGENTS.md` lists the pages to update. Contributors without access: describe the change in the PR and the maintainer updates the docs.

## Commits and releases

- Use Conventional Commits (`feat(select): …`, `fix(time): …`, `docs: …`). PRs are squash-merged, so the PR title becomes the commit on `master`.
- **Commits and PRs carry the maintainer's name only.** No `Co-Authored-By` trailer, no "Generated with" footer, no mention of an AI tool or model in commit messages, PR titles or bodies, branch names or code comments. The `commit-msg` hook rejects them.
- Don't commit, push or open a PR unless the maintainer asks for it in that message.
- Don't bump `version` or edit `CHANGELOG.md`. release-please does both in its release PR.
