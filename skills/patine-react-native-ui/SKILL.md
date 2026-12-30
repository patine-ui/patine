---
name: patine-react-native-ui
description: Build React Native, Expo and React Native Web screens with Patine UI (patine-ui). Use when a project has patine-ui or @patine-ui/icons installed, when adding or changing a screen, form, picker, sheet, dialog, table or navigation in an Expo or React Native app, or when someone asks for a component library that runs on iOS, Android and the web in Expo Go. Has every component's props, the rules, and a check to run on the result.
license: MIT
metadata:
  homepage: https://patine.dev
---

# Build React Native UI with Patine

`patine-ui` is a React Native component library for iOS, Android and the web. Props follow shadcn/ui and Radix names. It isn't Tailwind and it isn't the DOM.

## The loop

1. **Settle what it is.** Which screen, for whom, the one thing they must see, and what each control does. Then look for `theme=` on `PatineProvider`. None, in a new app: make one before the screen, with `make_theme` or the `patine-theme` skill. Use the brand color you were given; without one, choose one that suits what the app is for (blue only for a reason: it's what every agent picks), say which at the end and offer to change it. Don't stop to ask: a color is one line to change, and a screen to look at gets a better answer than a question. None, in an app that already has screens: leave its look alone and offer a theme at the end. The default look is where generated apps look alike.
2. **Start from a whole screen.** With the `patine` MCP server, `get_recipe` ("settings", "log in", "chat") gives one with its loading, empty and failed states and its wide layout. Change it to fit; don't start from nothing.
3. **Find.** [references/index.md](references/index.md) lists every component by import path. With the `patine` MCP server, `search_docs` finds them from a task ("date range with a minimum stay").
4. **Read the props** of every component you'll use, before you write: `references/<path>.md` ([references/date.md](references/date.md) for `DatePickerField`), or `get_component_docs`, which adds examples and rules and takes several names in one call. For a page in full, `grep -n "^## Date Picker$" node_modules/patine-ui/llms-full.txt` and read on from that line. Never read that file whole: it's over 1 MB.
5. **Write the screen.**
6. **Check it:** the MCP tool `check`, or `npx -y @patine-ui/mcp check src/screens/Home.tsx`. Fix each error and warning by its `Fix:` line and run it again until it's clean. Then `npx tsc --noEmit`.
7. **Look at it**, in light and dark, narrow and wide, on the platforms the project ships to. A clean check can't see the layout.

If the installed version differs from these references, the project wins: `node_modules/patine-ui/lib/**/*.d.ts` has every prop with a comment.

## Set up

It needs React 19 and React Native 0.86 to 0.89 (Expo SDK 58 or 59).

```sh
npx expo install patine-ui react-native-reanimated react-native-gesture-handler react-native-worklets
npx expo install @patine-ui/icons react-native-svg   # only for the icons
```

```tsx
import { PatineProvider, Toaster } from 'patine-ui';

export default function RootLayout() {
  return (
    <PatineProvider>
      <App />
      <Toaster />
    </PatineProvider>
  );
}
```

The provider is where the theme, the words and the direction are set; without it components use their defaults. One, around the whole app. `<Toaster />` once, last, if anything calls `toast()`. Without Expo Router, wrap the app in `GestureHandlerRootView` too.

## Rules

Everything is a named export of `patine-ui`. Metro doesn't tree-shake, so a native app also adds `plugins: ['patine-ui/babel']` to babel.config.js (with `presets: ['babel-preset-expo']`): it then bundles only what it uses. Without the plugin everything works, only larger.

**Text goes in `<Text>`.** A bare string in a layout crashes iOS and Android. `Button`, `Badge` and `CardTitle` take a string as their only child. How it looks is props, not `style`: `variant` (`lead`, `caption`, `overline`, `quote`, `code`), `highlight`, `italic`, `underline`, `strikethrough`, `align`, `leading`, `tracking`, `transform`, `wrap`. Long text that opens is `ReadMore`; words that go somewhere are `Link`.

```tsx
// Wrong
<VStack>Total {count && <Badge>{count}</Badge>}</VStack>
// Right
<VStack><Text>Total</Text>{count > 0 && <Badge>{count}</Badge>}</VStack>
```

**An icon beside a label is a prop, and an icon alone needs a name.** Look icon names up (`search_icons`): a guessed one fails the type check.

```tsx
// Wrong
<Button onClick={add} className="mt-4"><Icon name="plus" /> Add</Button>
<Button size="icon"><Icon name="bell" /></Button>
// Right
<Button onPress={add} startIcon={<Icon name="plus" />}>Add</Button>
<Button size="icon" aria-label="Alerts"><Icon name="bell" /></Button>
```

A button that acts has a `startIcon` that says what it does. Words alone suit `ghost` and `link`.

**Fixed slots are props on the root.** Use `CardHeader` or `DialogContent` only for a layout the props can't draw.

```tsx
// Wrong
<Card><CardHeader><CardTitle>Plan</CardTitle></CardHeader><CardContent><Text>Pro</Text></CardContent></Card>
// Right
<Card title="Plan" footer={<Button>Change</Button>}><Text>Pro</Text></Card>
<Dialog trigger={<Button>Edit</Button>} title="Edit profile" actions={[{ label: 'Save', onPress: save }]}>{form}</Dialog>
```

**State.** `value` + `onValueChange`; `checked` + `onCheckedChange` for a checkbox or switch; `open` + `onOpenChange` for anything that opens. Or leave them out and pass `defaultValue`, `defaultChecked`, `defaultOpen`. In a form use the `…Field` components (`DatePickerField`, `TimePickerField`): they open and close themselves, and take `label` and `error`. In an HTML form on the web, `name` on any input sends its value, `required` stops the form without it, and a `Button` with `type="submit"` or `"reset"` does the rest.

```tsx
const [stay, setStay] = useState<DateRange | null>(null); // the type is exported by 'patine-ui'
<DatePickerField label="Stay" mode="range" minRangeDays={2} minDate={new Date()} value={stay} onValueChange={setStay} />
```

**Colors, spacing and radius come from the theme.** A hard-coded color breaks dark mode.

```tsx
// Wrong
<View style={{ backgroundColor: '#fff', padding: 16 }}><Text style={{ color: '#666' }}>Due today</Text></View>
// Right
<Box background="surface" padding="md" radius="lg"><Text color="textSecondary">Due today</Text></Box>
```

In your own styles, `const { colors, spacing } = useTheme()`. Change the look once, with `theme` on `PatineProvider`: there's no `design` prop, and restyling components one by one drifts. Every component also takes `style` (the root), `styles` (its named parts) and `theme`.

**Sound and haptics are built in.** Components tick, click and tap by themselves, so never call `Haptics` in `onValueChange` or `onValueChanging`: it would be felt twice. Sounds are off by default: in a browser `feedback={{ sound: true }}` on `PatineProvider` turns them on, and most web apps should stay silent. A phone's haptics need only `npx expo install expo-haptics`: Patine finds it, so write no code for it. `playHaptic` in `PatineProvider`'s `feedback` replaces it, and a phone's sounds stay off until `feedback` has a `playSound`. `feedback={false}` on a button or the provider turns them off, and the provider's `volume` and `strength`, 0 to 1, say how loud and how strong (0.3 and 0.5 to start with). For one component or a part of the app, put `<FeedbackScope haptics={false}>` round it (`sound`, `volume`, `haptics`, `strength`; from 1.1.0); your own components call `giveFeedback('press')` from `useFeedback()`.

**Safe areas are the app's.** Patine doesn't add them around a screen: use `useSafeAreaInsets()` from `react-native-safe-area-context` (Expo Router has it; otherwise add the package). Its own sheets, bars and overlays handle theirs.

## Finished means

- **Every control does its thing.** A row that only shows a toast with its own name, or a switch nobody reads, isn't done. Build it, take it from the screen's props, or leave it out and say so. A dark mode choice goes to `colorScheme` on `PatineProvider`.
- **Every state is there:** loading (`Skeleton`), empty and nothing found (`EmptyState`), failed (`Alert` with a retry). Deleting is undone from a toast, or asked first (`AlertDialog`).
- **The page is painted:** `<Box flex={1} background="background">` at the root. Without it, dark mode puts light text on a white window.
- **Wide is another layout,** not a stretched one: `Container` stops the content, `AppShell` moves the navigation to the side, two panes from 840.
- **It belongs to this app:** its own theme, words only it would say, and no big icon in a circle over a centered slogan.

## Patine Pro

Signature pieces, blocks, whole apps and more icons are Pro: [references/pro.md](references/pro.md) lists them. They aren't in `patine-ui`, and there's no `@patine-ui/pro` package.

- If `components/patine/<item>.tsx` is in the project, import from `@/components/patine/<item>`.
- If it isn't and the list marks it free, `npx @patine-ui/cli add <item> --yes` is all it takes.
- If it isn't and it's any other, say it needs a license. The user runs `npx @patine-ui/cli login` once, in their own terminal: never ask for the key in the chat, and never write it to a file. Then `npx @patine-ui/cli add <item> --yes` writes the item's file, which you can change, and installs its packages. How it moves is in one of them, `@patine-pro/core`, which is compiled: don't try to edit it.
- Without a license, build with the closest free component and say so.
- A piece that needs `@shopify/react-native-skia` also needs `npx setup-skia-web public` once, on the web.
