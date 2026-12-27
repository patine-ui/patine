<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://patine.dev/img/wordmark-dark.svg">
    <img src="https://patine.dev/img/wordmark.svg" alt="Patine" height="44">
  </picture>
</h1>

[![npm](https://img.shields.io/npm/v/patine-ui)](https://www.npmjs.com/package/patine-ui) [![license](https://img.shields.io/npm/l/patine-ui)](LICENSE) [![OpenSSF Scorecard](https://api.securityscorecards.dev/projects/github.com/patine-ui/patine/badge)](https://scorecard.dev/viewer/?uri=github.com/patine-ui/patine)

React Native components for iOS, Android and the web from one codebase: 73 of them, MIT, with no native code of their own. One design on every platform, with each platform's behavior, motion that follows the finger and an API that follows shadcn/ui.

<a href="https://patine.dev/components">
  <img src="https://patine.dev/img/og/components.jpg" alt="Patine components: switches, a rating, sliders, a chart, an order list and a player in dark mode" width="720">
</a>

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

## Free and Pro

| | What you get |
|---|---|
| Free, in this repo (MIT) | `patine-ui`: the 73 components, theming, dark mode, right to left and accessibility. [`@patine-ui/icons`](packages/icons): 227 icons. [`@patine-ui/mcp`](packages/mcp): the server for coding agents. |
| Free, on the site | 4 signature pieces: Passcode, Ticket, Liquid Tabs and Pull to Refresh |
| [Patine Pro](https://patine.dev/pricing) (paid) | The other [signature pieces](https://patine.dev/signature) (46 in all), 11 [blocks](https://patine.dev/blocks), 9 [apps](https://patine.dev/apps) and 670 icons |

## For coding agents

```sh
npx skills add patine-ui/patine                  # skills: props, rules and design guides
claude mcp add patine -- npx -y @patine-ui/mcp   # the MCP server, here for Claude Code
npx -y @patine-ui/mcp check src                  # finds props and imports that don't exist
```

## Links

[Documentation](https://patine.dev/docs/intro) · [Quick start](https://patine.dev/docs/getting-started/quick-start) · [Components](https://patine.dev/components) · [API reference](https://patine.dev/docs/api/reference) · [Changelog](https://patine.dev/changelog) · [llms.txt](https://patine.dev/llms.txt)

[Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Roadmap](ROADMAP.md) · support@patine.dev

Emoji data comes from [emojibase](https://emojibase.dev) (MIT). Patine is MIT licensed.
