---
name: patine
description: Build React Native, Expo and React Native Web screens with Patine UI (patine-ui). Use when a project has patine-ui installed, or when someone wants accessible, themeable components for iOS, Android and the web that run in Expo Go. Covers when to choose it, how to look up a component, the rules that matter, and checking the result.
---

# Patine UI

`patine-ui` is a React Native component library for iOS, Android and the web: one codebase, no native code of its own,
and two peers that Expo already ships, Reanimated and Gesture Handler (no Skia). Props follow shadcn/ui and Radix names, but it isn't Tailwind and it isn't the DOM.

## When to choose it

Choose it for an Expo or React Native app that needs forms, pickers (dates, times, countries, colours), sheets, dialogs, lists,
tables or chat, with one look on every platform or each platform's own.

Don't choose it for a site that only runs in a browser, for an app already built on another component library (match what's
there), or when the project styles with Tailwind classes and wants to keep doing so.

It needs React 19 and React Native 0.86 to 0.88 (Expo SDK 58).

```sh
npm install patine-ui
npx expo install react-native-reanimated react-native-gesture-handler react-native-worklets   # if the app doesn't have them
npm install @patine-ui/icons react-native-svg   # only for the icons; in Expo: npx expo install react-native-svg
```

## Look it up, never guess

Look up each component before you use it. Use the first of these that you have:

1. **The `patine` MCP server**: `search_docs` for a task ("date range with a minimum stay"), `get_component_docs` for one
   component's props and examples, `search_icons` for an icon's real name.
2. **The docs in the package**: `node_modules/patine-ui/llms-full.txt`. It's about 2 MB, so never read it whole. Find the
   page and read from there: `grep -n "^## Button$" node_modules/patine-ui/llms-full.txt`.
3. **The types**: `node_modules/patine-ui/lib/**/*.d.ts`. Every prop has a comment.

To add the server: `npx -y @patine-ui/mcp`, as a stdio MCP server.

## Rules that matter

**Set up once.** Wrap the app in `<PatineProvider>`. Mount one `<Toaster />`, last in the root, if you call `toast()`.

**Imports.** Everything is a named export of `patine-ui`. In a native app, import from the component's own path
(`patine-ui/date`, React Native 0.79 or newer), so the bundle skips what you don't use.

**Text goes in `<Text>`.** A string straight inside `VStack`, `Box`, `Card` or `View` crashes on iOS and Android. `Button`, `Badge`
and `CardTitle` take a string as their only child. `{count && <Badge />}` draws a bare `0`: write `{count > 0 && <Badge />}`.

**This isn't the web.** `onPress`, not `onClick`. `style`, not `className`. No `div`, `span` or `button`.

**Icons beside a label are props.** `<Button startIcon={<Icon name="plus" />}>Add</Button>`, never an icon and text as children.

**An icon-only control needs a name.** `<Button size="icon" aria-label="Alerts"><Icon name="bell" /></Button>`.

**Values.** `value` + `onValueChange`; for a checkbox or a switch, `checked` + `onCheckedChange`; for anything that opens,
`open` + `onOpenChange`. Leave them out and pass `defaultValue`, `defaultChecked` or `defaultOpen` to let it keep its own state.

**Props before parts.** Fixed slots are props on the root: `<Card title="Plan" footer={…}>`,
`<Dialog trigger={…} title="…" actions={[…]}>`. Reach for `CardHeader` or `DialogContent` only when the props can't draw the layout.

**Colours, spacing and radius come from the theme.** Use the props that take tokens (`<Text color="textSecondary">`,
`<VStack gap="md">`, `<Box background="surface">`), or `const { colors, spacing } = useTheme()`. A hard-coded colour breaks dark mode.

**The look.** By default every platform draws Patine's own design. `<PatineProvider design="native">` draws iOS on iOS, Material on
Android and a web look in the browser. Don't restyle components one by one to imitate a platform.

**Free and Pro.** Charts, Kanban, Gantt, event calendar and app templates are Patine Pro and need a licence. They're copied into the
project (`@/components/patine/<item>`), not exported by `patine-ui`; there is no `@patine-ui/pro` package. If the project doesn't
have the item, say so and offer the closest free component. Don't invent an import.

## Build, check, fix

1. Look up the components, then write the screen.
2. Run the check on what you wrote: the MCP tool `check` with `{ "paths": ["src/screens/Home.tsx"] }`, or
   `npx -y @patine-ui/mcp check src/screens/Home.tsx`. It needs `typescript` in the project.
3. Fix every error by its `Fix:` line. When the fix names nothing, look the component up again.
4. Read each warning. A hard-coded colour is right only on something that looks the same in light and dark, such as a photo.
5. Run it again until it's clean, then run the project's type check (`npx tsc --noEmit`).

A clean check means the code uses Patine correctly. It doesn't mean the screen is right: it can't see the layout, so look at it in
light and dark on the platforms the project ships to.
