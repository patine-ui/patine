<h1>
  <a href="https://patine.dev">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://patine.dev/img/wordmark-lime-dark.svg">
      <img src="https://patine.dev/img/wordmark-lime.svg" alt="Patine" height="44">
    </picture>
  </a>
</h1>

[![npm](https://img.shields.io/npm/v/patine-ui)](https://www.npmjs.com/package/patine-ui) [![downloads](https://img.shields.io/npm/dw/patine-ui)](https://www.npmjs.com/package/patine-ui) [![CI](https://github.com/patine-ui/patine/actions/workflows/ci.yml/badge.svg?branch=master)](https://github.com/patine-ui/patine/actions/workflows/ci.yml) [![license](https://img.shields.io/npm/l/patine-ui)](https://github.com/patine-ui/patine/blob/master/LICENSE) [![OpenSSF Scorecard](https://api.securityscorecards.dev/projects/github.com/patine-ui/patine/badge)](https://scorecard.dev/viewer/?uri=github.com/patine-ui/patine)

React Native components that move under your finger, on iOS, Android and the web from one codebase. 73 of them, MIT, with no native code of their own.

[patine.dev](https://patine.dev) · [Components](https://patine.dev/components) · [Signature](https://patine.dev/signature) · [Apps](https://patine.dev/apps) · [Docs](https://patine.dev/docs/intro) · [Early access](https://patine.dev/waitlist)

<p align="center">
  <a href="https://patine.dev/components/calendar"><img src="https://raw.githubusercontent.com/patine-ui/patine/master/.github/readme/calendar.webp" width="24%" alt="Calendar: a range of days is picked and the month slides"></a>
  <a href="https://patine.dev/components/swipeable-row"><img src="https://raw.githubusercontent.com/patine-ui/patine/master/.github/readme/swipeable-row.webp" width="24%" alt="Swipeable Row: a row is pulled to show its actions, springs back, and is swiped away"></a>
  <a href="https://patine.dev/components/wheel-picker"><img src="https://raw.githubusercontent.com/patine-ui/patine/master/.github/readme/wheel-picker.webp" width="24%" alt="Wheel Picker: a height wheel is spun and settles"></a>
  <a href="https://patine.dev/components/time-picker"><img src="https://raw.githubusercontent.com/patine-ui/patine/master/.github/readme/clock.webp" width="24%" alt="Time Picker: a clock hand is dragged around the dial"></a>
</p>
<p align="center">
  <a href="https://patine.dev/components/slider"><img src="https://raw.githubusercontent.com/patine-ui/patine/master/.github/readme/slider.webp" width="24%" alt="Slider: dragging it dims and lights a room"></a>
  <a href="https://patine.dev/components/table"><img src="https://raw.githubusercontent.com/patine-ui/patine/master/.github/readme/table.webp" width="24%" alt="Table: rows are selected and sorted with a mouse"></a>
  <a href="https://patine.dev/components/sortable-list"><img src="https://raw.githubusercontent.com/patine-ui/patine/master/.github/readme/sortable-list.webp" width="24%" alt="Sortable List: rows are dragged into a new order"></a>
  <a href="https://patine.dev/components/bottom-sheet"><img src="https://raw.githubusercontent.com/patine-ui/patine/master/.github/readme/bottom-sheet.webp" width="24%" alt="Bottom Sheet: a sheet is dragged between its two heights"></a>
</p>
<p align="center">
  <a href="https://patine.dev/components/combobox"><img src="https://raw.githubusercontent.com/patine-ui/patine/master/.github/readme/combobox.webp" width="24%" alt="Combobox: typing filters a list of airports on the web"></a>
  <a href="https://patine.dev/components/completion"><img src="https://raw.githubusercontent.com/patine-ui/patine/master/.github/readme/completion.webp" width="24%" alt="Completion: a payment spins and closes on a check"></a>
  <a href="https://patine.dev/components/switch"><img src="https://raw.githubusercontent.com/patine-ui/patine/master/.github/readme/switch.webp" width="24%" alt="Switch: settings are flipped and dragged on and off"></a>
  <a href="https://patine.dev/components/otp-input"><img src="https://raw.githubusercontent.com/patine-ui/patine/master/.github/readme/otp-input.webp" width="24%" alt="OTP Input: a six digit code is typed, box by box"></a>
</p>

## What it is

One design on every platform, with each platform's behavior: sheets and gestures on a phone, hover, keyboard and dropdowns on the web. Theming, dark mode, right to left and accessibility are built in, and the API follows shadcn/ui.

## Install

```sh
npx expo install patine-ui react-native-reanimated react-native-gesture-handler react-native-worklets
```

Without Expo, use your package manager, and set up Reanimated as [its guide](https://docs.swmansion.com/react-native-reanimated/docs/fundamentals/getting-started) says. Needs React 19, React Native 0.86 to 0.89, Reanimated 4.7.1 or later (4.8 for React Native 0.89) and Gesture Handler 3.3 or later. Runs in Expo Go and in the browser.

## Use

```tsx
import { useState } from 'react';
import { Button, Card, DatePicker, PatineProvider } from 'patine-ui';

export default function App() {
  const [date, setDate] = useState<Date | null>(new Date());

  return (
    <PatineProvider>
      <Card title="Pick a day" footer={<Button onPress={() => console.log(date)}>Book</Button>}>
        <DatePicker value={date} onValueChange={setDate} minDate={new Date()} />
      </Card>
    </PatineProvider>
  );
}
```

Metro doesn't tree-shake, so in a native app add the Babel plugin to bundle only what you import. In `babel.config.js` (an Expo app without the file also needs `npx expo install babel-preset-expo`):

```js
module.exports = (api) => {
  api.cache(true);
  return { presets: ['babel-preset-expo'], plugins: ['patine-ui/babel'] };
};
```

## What is inside

- **Pickers**: calendar, date, time, duration, wheel, color, country, emoji
- **Inputs**: fields, select, combobox, slider, switch, OTP, a whole sign in, rating, signature, profile photo, photo crop
- **Overlays**: bottom sheet, dialog, menu, popover, tooltip
- **Data and lists**: table, sortable and swipeable lists, carousel, stat, odometer
- **Around them**: navigation, feedback, chat, layout and text

The [full list](https://github.com/patine-ui/patine/blob/master/COMPONENTS.md), and each one live on [patine.dev/components](https://patine.dev/components). Also free: [`@patine-ui/icons`](https://github.com/patine-ui/patine/tree/master/packages/icons) (227 icons), [`@patine-ui/mcp`](https://github.com/patine-ui/patine/tree/master/packages/mcp) for coding agents, four signature pieces (Passcode, Ticket, Liquid Tabs, Pull to Refresh) and two blocks (Code Check, Order Summary) on the site.

## For coding agents

```sh
npx skills add patine-ui/patine                  # skills: props, rules and design guides
claude mcp add patine -- npx -y @patine-ui/mcp   # the MCP server, here for Claude Code
npx -y @patine-ui/mcp check src                  # finds props and imports that don't exist
```

## Links

[Quick start](https://patine.dev/docs/getting-started/quick-start) · [API reference](https://patine.dev/docs/api/reference) · [Changelog](https://patine.dev/changelog) · [llms.txt](https://patine.dev/llms.txt)

[Contributing](https://github.com/patine-ui/patine/blob/master/CONTRIBUTING.md) · [Security](https://github.com/patine-ui/patine/blob/master/SECURITY.md) · [Roadmap](https://github.com/patine-ui/patine/blob/master/ROADMAP.md) · support@patine.dev

[Patine Pro](https://patine.dev/pricing), paid, adds more signature pieces and blocks, and whole apps.

Emoji data comes from [emojibase](https://emojibase.dev) (MIT). Patine is MIT licensed.
