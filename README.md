<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://patine.dev/img/wordmark-dark.svg">
    <img src="https://patine.dev/img/wordmark.svg" alt="Patine" height="44">
  </picture>
</h1>

[![npm](https://img.shields.io/npm/v/patine-ui)](https://www.npmjs.com/package/patine-ui) [![license](https://img.shields.io/npm/l/patine-ui)](LICENSE)

**Make your app feel alive.** React Native components for iOS, Android and the web from one codebase, in one design that behaves like each platform. No native code of its own, two peers that Expo already ships, and an API that follows shadcn/ui.

<p align="center">
  <a href="https://patine.dev/docs/intro"><b>Documentation</b></a> ·
  <a href="https://patine.dev/docs/getting-started/quick-start">Quick start</a> ·
  <a href="https://patine.dev/docs/api/reference">API reference</a> ·
  <a href="https://patine.dev/llms-full.txt">llms-full.txt</a>
</p>

```tsx
import { useState } from 'react';
import { Button, Card, DatePicker } from 'patine-ui';

export default function BookingCard() {
  const [date, setDate] = useState<Date | null>(new Date());

  return (
    <Card title="Pick a day" footer={<Button onPress={() => console.log(date)}>Book</Button>}>
      <DatePicker value={date} onValueChange={setDate} minDate={new Date()} />
    </Card>
  );
}
```

## Why Patine

- **One codebase.** The same components and props on iOS, Android and the web, with touch, keyboard, hover and screen readers handled on each.
- **Little to set up.** Pure JavaScript with two peers, Reanimated and Gesture Handler, which Expo already ships: motion runs on the UI thread and follows your finger. Runs in Expo Go, bare React Native and React Native Web, and ships in OTA updates. No Skia, SVG or Tailwind.
- **One element for the common case.** Titles, descriptions, icons, actions and triggers are props: `<Alert title="Saved" description="…" />`, `<Card title="Pro plan" footer={…} />`, `<Dialog trigger={…} title="Edit profile" actions={[…]} />`, `<Tabs items={[…]} />`.
- **Familiar API.** shadcn/ui and Radix names: `variant`, `size`, `checked` + `onCheckedChange`, `value` + `onValueChange`, `open` + `onOpenChange` on every overlay. The shadcn parts (`CardHeader`, `DialogContent`…) are there too, for layouts the props don't cover.
- **It answers the hand.** Springs that can be caught half way, markers and thumbs you can drag, and quiet sound and haptics on every control, in the free components as in Pro.
- **Finished on day one.** The Patine design looks the same on every platform, while sheets, insets, gestures and focus follow each platform. One theme drives colors, radius, type and every component's shadow (`theme.shadows`).
- **Accessible by default.** Roles, labels and states on every component, 44pt touch targets, a focus ring on the web, and animations that respect reduced motion.
- **Typed.** Generic value types, and `mode="range"` gives you a typed `{ start, end }`.

## Install

```sh
npm install patine-ui
# or
yarn add patine-ui
# or
pnpm add patine-ui
```

It has two peers, `react-native-reanimated` and `react-native-gesture-handler`. Expo's default template has both; if your app doesn't:

```sh
npx expo install react-native-reanimated react-native-gesture-handler react-native-worklets
```

Expo Go carries them too, so there's nothing to rebuild there. A bare React Native app also adds the `react-native-worklets/plugin` Babel plugin and runs `pod install`, as [Reanimated's setup](https://docs.swmansion.com/react-native-reanimated/docs/fundamentals/getting-started) says.

## Quick start

Wrap your app in `PatineProvider` once. It sets the theme and the color scheme for every component below it.

```tsx
import { Heading, PatineProvider, Switch, VStack } from 'patine-ui';

export default function App() {
  return (
    <PatineProvider colorScheme="auto">
      <VStack gap="md" padding="lg">
        <Heading level={1}>Settings</Heading>
        <Switch label="Notifications" defaultChecked />
      </VStack>
    </PatineProvider>
  );
}
```

`colorScheme="auto"` is the default, so `<PatineProvider>` alone works too.

## Components

| Category | Components |
|---|---|
| Layout & text | [Text, Heading, ReadMore](https://patine.dev/components/text) · [Stack, HStack, VStack](https://patine.dev/components/stack) · [Box, Grid, Container, Center, Spacer, AspectRatio](https://patine.dev/components/layout) · [Separator](https://patine.dev/components/separator) · [VisuallyHidden, Slot, Portal](https://patine.dev/components/layout) |
| Buttons | [Button](https://patine.dev/components/button) · [IconButton](https://patine.dev/components/icon-button) · [ButtonGroup](https://patine.dev/components/button) · [ToggleGroup, ToggleButton](https://patine.dev/components/button) · [Link](https://patine.dev/components/button) · [Fab](https://patine.dev/components/button) · [CopyButton](https://patine.dev/components/button) |
| Forms | [TextField](https://patine.dev/components/text-field) · [TextArea](https://patine.dev/components/text-field) · [TagInput](https://patine.dev/components/tag-input) · [SearchField](https://patine.dev/components/text-field) · [NumberField, Stepper](https://patine.dev/components/number-field) · [PhoneField](https://patine.dev/components/country-picker) · [InputOTP](https://patine.dev/components/otp-input) · [Checkbox](https://patine.dev/components/checkbox) · [CheckboxGroup](https://patine.dev/components/checkbox) · [RadioGroup](https://patine.dev/components/radio-group) · [Switch](https://patine.dev/components/switch) · [Slider](https://patine.dev/components/slider) · [Rating](https://patine.dev/components/rating) · [SignaturePad](https://patine.dev/components/signature-pad) |
| Selection | [Select](https://patine.dev/components/select) · [Combobox](https://patine.dev/components/combobox) · [SelectList](https://patine.dev/components/select) · [SegmentedControl](https://patine.dev/components/segmented-control) · [ChipGroup](https://patine.dev/components/segmented-control) · [WheelPicker](https://patine.dev/components/wheel-picker) · [MultiWheelPicker](https://patine.dev/components/wheel-picker) · [CountryPicker](https://patine.dev/components/country-picker) · [LanguagePicker](https://patine.dev/components/language-picker) · [TimeZonePicker](https://patine.dev/components/time-zone-picker) · [EmojiPicker](https://patine.dev/components/emoji-picker) · [ColorPicker](https://patine.dev/components/color-picker) · [Picker sheets](https://patine.dev/components/date-picker) · [Picker fields](https://patine.dev/components/date-picker) |
| Date & time | [DatePicker](https://patine.dev/components/date-picker) and [date ranges](https://patine.dev/components/date-picker) · [DateWheelPicker](https://patine.dev/components/date-picker) · [DateTimePicker](https://patine.dev/components/date-time-picker) · [TimePicker](https://patine.dev/components/time-picker) and [time ranges](https://patine.dev/components/time-picker) · [DurationPicker](https://patine.dev/components/duration-picker) · [MonthPicker](https://patine.dev/components/month-picker) · [WeekStrip](https://patine.dev/components/calendar) · [ExpandableCalendar](https://patine.dev/components/calendar) |
| Overlays | [Dialog](https://patine.dev/components/dialog) · [AlertDialog](https://patine.dev/components/dialog) · [BottomSheet](https://patine.dev/components/bottom-sheet) · [Modal & Drawer](https://patine.dev/components/modal) · [Popover](https://patine.dev/components/popover) · [Tooltip](https://patine.dev/components/tooltip) · [DropdownMenu](https://patine.dev/components/action-sheet) · [ActionSheet](https://patine.dev/components/action-sheet) · [ImageViewer](https://patine.dev/components/image-viewer) |
| Navigation | [AppShell](https://patine.dev/components/appshell) · [Header](https://patine.dev/components/header) · [Tabs](https://patine.dev/components/tabs) · [BottomTabBar, NavigationRail](https://patine.dev/components/bottom-tab-bar) · [Steps](https://patine.dev/components/steps) · [Breadcrumbs](https://patine.dev/components/breadcrumbs) · [Pagination](https://patine.dev/components/pagination) |
| Lists & gestures | [List](https://patine.dev/components/list) · [SortableList](https://patine.dev/components/sortable-list) · [SwipeableRow](https://patine.dev/components/swipeable-row) · [Carousel & Pager](https://patine.dev/components/carousel) |
| Data display | [Card](https://patine.dev/components/card) · [Table](https://patine.dev/components/table) · [DescriptionList](https://patine.dev/components/description-list) · [Stat](https://patine.dev/components/stat) · [Odometer](https://patine.dev/components/odometer) · [Badge](https://patine.dev/components/badge) · [Pill](https://patine.dev/components/pill) · [Avatar](https://patine.dev/components/avatar) · [AvatarGroup](https://patine.dev/components/avatar) · [Image](https://patine.dev/components/image) · [Kbd](https://patine.dev/components/kbd) · [QRCode](https://patine.dev/components/qr-code) · [Accordion](https://patine.dev/components/accordion) · [Collapsible](https://patine.dev/components/collapsible) |
| Feedback | [Alert](https://patine.dev/components/alert) · [Toast](https://patine.dev/components/toast) · [Progress, ProgressCircle](https://patine.dev/components/progress) · [Spinner](https://patine.dev/components/spinner) · [Skeleton](https://patine.dev/components/skeleton) · [EmptyState](https://patine.dev/components/empty-state) · [Completion](https://patine.dev/components/completion) |
| Chat | [MessageBubble, ChatComposer, ChatThread, ChatStatus, TypingIndicator, SuggestionChips](https://patine.dev/components/chat), [ToolCall](https://patine.dev/components/tool-call) |
| Icons | [Patine Icons](https://patine.dev/icons) |

## Icons

[`@patine-ui/icons`](packages/icons) (MIT) has 227 outline icons drawn for Patine that follow your theme and flip in
right-to-left layouts: `<Icon name="bell" />`. It's a separate package because it needs `react-native-svg` (which runs in
Expo Go and on the web); `patine-ui` itself doesn't. Patine Pro takes the same names and adds 443 more
icons, and solid, duotone and color variants.

```sh
npx expo install @patine-ui/icons react-native-svg
```

## Theming

Patine is one design: the same finished look on every platform, with each platform's behavior. The look is yours to change through the theme.

Theme tokens cover colors, radius, spacing and typography. Light and dark themes follow the OS, and you can override any token for the whole app or for one component:

```tsx
<PatineProvider
  theme={{ colors: { primary: '#4F46E5' }, radius: { md: 12 } }}
  darkTheme={{ colors: { primary: '#818CF8' } }}
>
  {/* app */}
</PatineProvider>
```

A component's `theme` reaches everything inside it, its parts and your children alike, the way the provider's do.

Set `primary` alone and it stays readable: `onPrimary` (what's drawn on it) and `primaryText` (links, checks, the current tab) follow it to a shade with at least 4.5:1 contrast, and `primaryMuted` (its soft tint) is made from it. Set them too and yours win.

Fonts plug in through the theme by role (`body`, `heading`, `display`, `numeric`, `mono`), one family name per weight. Patine ships no font files: load them your way (Expo's `useFonts`, `@font-face`) and pass the names. With no `mono` of yours, code draws in the system's fixed-width font. `Heading` draws in `heading`; `Stat`, table numbers and `<Text font="numeric">` draw in `numeric` with tabular figures, so amounts line up. The scale runs `xs` to `3xl`, then `display` and `hero` for big numbers; `lineHeights` and `tracking` set each step (without `tracking`, iOS spaces the system font as Apple does):

```tsx
<PatineProvider
  theme={{
    typography: {
      fonts: {
        body: { regular: 'Manrope_400Regular', medium: 'Manrope_500Medium', semibold: 'Manrope_600SemiBold' },
        heading: { regular: 'Newsreader_500Medium' },
      },
      lineHeights: { md: 24, '3xl': 40 },
    },
  }}
>
  {/* app */}
</PatineProvider>
```

Each visual part of a component is styled through its `styles` prop (`style` is the root), and rows, days and triggers can be replaced with render props:

```tsx
<Button styles={{ label: { letterSpacing: 0.5 } }}>Save</Button>
<Checkbox label="Remember me" styles={{ box: { borderRadius: 4 }, label: { fontWeight: '600' } }} />
```

### Translation and right to left

Every word a component shows or says by default comes from one place. Translate them for the whole app with `labels`; a component's own label props still win. `dir` sets which way text runs, so arrows, swipes, sliders and chevrons follow it (on the web it defaults to the page's `dir`):

```tsx
<PatineProvider dir="rtl" labels={{ close: 'إغلاق', cancel: 'إلغاء', pagination: { next: 'التالي', previous: 'السابق' } }}>
  {/* app */}
</PatineProvider>
```

`DEFAULT_LABELS` lists every key, and `useLabels()` and `useDirection()` read them in your own components. See [Theming](https://patine.dev/docs/guides/theming) and [Styling](https://patine.dev/docs/guides/styling).

### Sound and haptics

Everything a hand moves answers it: a wheel and a slider tick, higher on the way up, a switch sounds on and off, a sheet clicks into its next stop, a field that turns wrong is heard once. The sounds are made in code, so there is nothing to download, and one press makes one sound. A value your app changes makes none.

Sounds are off until you ask, because nobody expects a web page to click. In a browser one prop turns them on, from the visitor's first press; haptics are on where the browser vibrates:

```tsx
<PatineProvider feedback={{ sound: true }}>{/* app */}</PatineProvider>
```

On a phone, haptics need one package and no code:

```bash
npx expo install expo-haptics
```

Patine finds it by itself; in a dev build or a bare app, rebuild after installing it. Without it, iOS has no haptics, and Android gives short plain pulses if the app's manifest has the `VIBRATE` permission. In development the console says so once.

To use another haptics package, or to choose each haptic yourself, pass `playHaptic`. It replaces all of the above:

```tsx
import * as Haptics from 'expo-haptics';

const HAPTICS = {
  selection: () => Haptics.selectionAsync(),
  light: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
  medium: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium),
  success: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
  error: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error),
};

<PatineProvider feedback={{ playHaptic: (name) => HAPTICS[name]() }}>{/* app */}</PatineProvider>;
```

The browser's player is a `.web.js` file: a bundler has to resolve `.web.js` before `.js`, as `react-native-web`, Reanimated and Gesture Handler need too. Metro does; one that doesn't gets the phone's player, which has no sound.

With sounds on, Chrome plays the first press, on a touch screen too. Safari, Firefox and phones' browsers haven't been tried yet. On a Chrome page served over plain `http`, or whose `Permissions-Policy` forbids `speaker-selection`, opening the mixer stops the page for a moment, so it happens a second after the first press and the first sounds are missed.

React Native has no mixer of its own, so on iOS and Android sounds stay off until you pass `playSound`: it gets the sound's name, its samples and how loud and fast to play them, and `toWav` from `patine-ui/core` turns samples into a file. `feedback={false}` turns it all off, `{ haptics: false }` the haptics alone, `{ volume: 0.3 }` makes it quieter and `{ strength: 0.3 }` its haptics lighter (both are at half, `0.5`, until you say). For one button, `feedback={false}` or another event's name (`feedback="send"`). Your own components play the same events with `giveFeedback('detent')` and `giveTick(0.4)`, and `playSound` from `patine-ui/core` plays a sound you describe yourself (`{ name, voices }`). Outside React, `setFeedback({ sound: false })` changes only what you name, so a mute button leaves your players in place, `getFeedback()` reads what is set, and `watchFeedback` tells a settings page when it changes. `canPlaySounds()` and `canPlayHaptics()` say whether there is anything to set.

## Accessibility

- Roles, labels and states (`checked`, `selected`, `expanded`, `disabled`) for VoiceOver, TalkBack and web screen readers.
- Touch targets of at least 44pt, added to small controls automatically on phones and under a finger in the browser.
- Full keyboard use and a visible focus ring on every pressable control on the web.
- Text scales with the OS font size, up to 1.6× so fixed-height controls keep their text.
- Real web semantics for search engines and assistive tech: `href` on Button, Card, ListItem, tab bar items and breadcrumbs renders an `<a href>` (and opens the URL on iOS and Android), the tab bars are `<nav>` landmarks, Header is a `<header>`, headings are `<h1>`–`<h4>`, and Image's `alt` reaches the `<img>`.
- Animations stop when the OS asks to reduce motion.
- Names, the 12/24-hour clock and the first day of the week come from `Intl`; layouts flip for RTL (`dir` on the provider), and every default word can be translated (`labels`).

Details per component are in the [accessibility guide](https://patine.dev/docs/guides/accessibility).

## For AI agents

Patine is made to be written by coding agents. Give yours one of these:

```sh
npx skills add patine-ui/patine                          # 12 skills: every prop, the rules, and design guides (Claude Code, Codex, Cursor, Copilot…)
claude mcp add patine -- npx -y @patine-ui/mcp           # the MCP server: whole screens, themes, docs, icons, a check
npx -y @patine-ui/mcp agents                             # writes the rules and a component index into your AGENTS.md
```

- Never wrote code? [Start here](https://patine.dev/docs/resources/vibe-coding): from an idea to an app on your phone, with the prompts to copy.
- The [skills](https://patine.dev/docs/resources/skills) cover motion, layout, color, type, forms, states and accessibility, and help in any project, with Patine or without.
- In Claude Code, one plugin has both: `claude plugin marketplace add patine-ui/patine`, then `claude plugin install patine@patine-ui`.
- `npx -y @patine-ui/mcp check src` finds props, values and imports that don't exist in the version you have, and says how to fix each.
- `node_modules/patine-ui/llms-full.txt` has the whole documentation for your version. It's over 1 MB: search it, never read it whole. Online: [`llms.txt`](https://patine.dev/llms.txt), and every page has a Markdown copy at its address plus `.md`.

[Setup for each client, and what the check catches](https://patine.dev/docs/resources/mcp).

## Keep native bundles small

Metro, which builds for iOS and Android, doesn't tree-shake. Add the plugin to `babel.config.js` (an app without the file also needs `npx expo install babel-preset-expo`) and restart with `npx expo start --clear`:

```js
module.exports = (api) => {
  api.cache(true);
  return { presets: ['babel-preset-expo'], plugins: ['patine-ui/babel'] };
};
```

`import { Button } from 'patine-ui'` then bundles the button and what it needs, not the whole library. Without the plugin everything works, only larger. You can also import from a component's own path, `patine-ui/button`, with no plugin.

Subpaths: `accordion` `action` `alert` `appshell` `avatar` `badge` `breadcrumbs` `button` `calendar` `card` `carousel` `chat` `checkbox` `collapsible` `color` `combobox` `completion` `core` `country` `date` `datetime` `descriptions` `dialog` `duration` `emoji` `empty` `field` `header` `iconbutton` `image` `kbd` `language` `layout` `lightbox` `list` `modal` `month` `odometer` `otp` `pagination` `pill` `popover` `progress` `qrcode` `radio` `rating` `segmented` `select` `separator` `sheet` `signature` `skeleton` `slider` `sortable` `spinner` `stack` `stat` `steps` `suggestions` `swipeable` `switch` `tabbar` `table` `tabs` `tags` `text` `textfield` `time` `timezone` `toast` `tooltip` `toolcall` `typing` `wheel`.

### Building your own components

`patine-ui` (also `patine-ui/core`) holds the provider and the hooks (`useTheme`, `useLabels`, `useDirection`, `usePlatform`), the animation hooks, and two building blocks the library itself is made of:

- `Touchable`: anything pressable. It needs a `role`, and brings the hover tint, the press dim or ripple, a keyboard focus ring (`focusRing`), the disabled state, a 44pt touch area for a finger (`minTarget`), and `href` (+ `external`) for a real link on the web.
- `createStyles`: a style sheet built from the theme once per theme, so theme colors and spacing cost nothing per render.
- The primitives the components draw with, each with the library's defaults built in: `Scroll` and `VirtualList` (taps work while the keyboard is up, no scrollbar track on the web), `Input` (the theme's type and colors, a capped font scale), `Span` (a run of text that takes its look from the text around it, for rich text), `Pressable` for surfaces that aren't controls (a backdrop, a drag area), and `AnimatedView`, `AnimatedText`, `AnimatedImage`, `AnimatedScrollView` with `animatedAdd`, `animatedMultiply`, `animatedSubtract`, `animatedEvent`, `createAnimatedValue` and `createAnimatedComponent` (an SVG shape), so your own components never import `Animated` or a view from `react-native`.
- What the free signature pieces are made of, for your own: `useKit` (their neutrals and an accent's tones, in the app's theme), `useHover` (a mouse over a view, as a shared value), `useOnScreen` (stop what moves by itself when nobody sees it), `GRAB_SURFACE`, `POINT_SURFACE` and `holdCursor` (the mouse's hand on the web), and `SIGNATURE_SPRINGS`.
- `ThemeScope` hands a component's `theme` down to everything inside it, and with `colorScheme` puts it in light or dark; `useFocusVisible` and `focusRing(color)` draw a ring on keyboard focus only; `useRovingGroup` and `useRovingItem` give your own radios, tabs or toggles one Tab stop and arrow keys on the web; `IS_WEB` tells whether a DOM exists (use `usePlatform()` for behavior). `Touchable`'s `hover={false}` drops the hover tint, for photos, cards that lift and selected rows.

```tsx
import { createStyles, Touchable, useTheme } from 'patine-ui';

const themed = createStyles((t) => ({ row: { padding: t.spacing.md, borderRadius: t.radius.md, backgroundColor: t.colors.surface } }));

const Row = ({ children }) => (
  <Touchable role="link" href="/orders" style={themed(useTheme()).row}>
    {children}
  </Touchable>
);
```

Charts get eight color-blind-safe series colors in `theme.chart`, tuned for light and dark; `theme.colors.media`, `onMedia`, `onMediaMuted`, `scrim` and `mediaTrack` are for anything drawn over photos and video.

A few live alongside related components: `PhoneField` is in `country`, `TimeRangePicker` in `time`, `ChipGroup` in `segmented`, and `DropdownMenu` and `ActionSheet` in `action`.

## Requirements

| | Version |
|---|---|
| `react` | 19 or later |
| `react-native` | 0.86 to 0.89 (New Architecture) |
| `react-native-reanimated` | 4.7.1 or later: 4.7 for React Native 0.86 to 0.88, 4.8 for 0.89 |
| `react-native-gesture-handler` | 3.3 or later |
| Expo | SDK 58 or 59, including Expo Go |
| `react-native-web` | Supported |

No other dependencies, and no Skia.

## Open core

The core library is MIT and free for any use. Everything an app needs to look finished and accessible stays in the free core. Patine Pro, a paid add-on, is in preview: see [the signature pieces](https://patine.dev/signature), [the apps](https://patine.dev/apps) and [pricing](https://patine.dev/pricing).

## Contributing

Issues and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) for setup, the example app and the docs site.

Emoji data comes from [emojibase](https://emojibase.dev) (MIT).

## License

MIT © Patine
