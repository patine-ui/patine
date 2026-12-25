---
name: patine-migrate
description: Move a React Native or Expo app to Patine UI (patine-ui), or update it to a newer patine-ui. Use when replacing React Native Paper, gluestack, NativeBase, Tamagui, React Native Elements, shadcn-style copies or hand-made components with patine-ui, when both are in one project, or when patine-ui's version changed. Gives the order to work in, what maps to what, what doesn't map, and how to prove nothing was lost.
license: MIT
metadata:
  homepage: https://patine.dev
---

# Move to Patine, one screen at a time

The app works on every commit. The old library leaves last. Never rewrite everything at once.

## 1. Look first

```sh
grep -rhoE "from '[^'.][^']*'" src app --include='*.tsx' | sort | uniq -c | sort -rn | head -30
```

Write down which components come from the old library and how often each is used, the versions of `react-native` and `expo`, and where the old theme is. Patine needs React Native 0.86 to 0.88 with React 19. On an older one, stop and say so: updating Expo is its own task, before this one.

## 2. Both side by side

1. Install: `npx expo install patine-ui react-native-reanimated react-native-gesture-handler react-native-worklets`.
2. Put `PatineProvider` inside the old provider, at the root, with one `Toaster`.
3. Move the brand over: the `patine-theme` skill, with the old primary color. The two then look related while both are there.
4. Commit.

## 3. One screen

1. Pick a small one that people use a lot.
2. List what each control on it does, before you touch it.
3. Read the props of each new component (`get_component_docs`, several names in one call). **Don't translate from memory**: names that look the same differ in detail.
4. Move it. Keep its logic, state and names. Change the interface only.
5. `npx -y @patine-ui/mcp check` on the file, then `npx tsc --noEmit`, then look at it in light and dark.
6. Go through your list: every control still does its thing. Commit.

Then the next. Shared components that many screens use come once two or three screens have shown what they need.

## What maps to what

| Before | Patine |
| --- | --- |
| `onClick`, `onChange`, `onChangeText` | `onPress`, `onValueChange` |
| `className`, `sx`, style props such as `mt="4"` | `gap` and `padding` on stacks, or `style` |
| `isDisabled`, `isLoading`, `isOpen` | `disabled`, `loading`, `open` |
| `leftIcon`, `icon="plus"` | `startIcon={<Icon name="plus" />}` |
| `mode="contained"`, `mode="outlined"` | the default `variant`, `variant="outline"` |
| `TextInput` with `label` and an error text beside it | `TextField` with `label`, `helperText`, `error` |
| `Modal` with a form in it | `Dialog`, or `BottomSheet` when it comes from the bottom of a phone |
| `Alert.alert` with two buttons | `AlertDialog` |
| `Snackbar`, `useToast()` | `toast('Saved')` and one `Toaster` |
| `Menu` with its own `visible` and `anchor` | `DropdownMenu` with a `trigger` |
| `CardHeader`, `CardContent`, `CardFooter` | `Card` with `title`, `description`, `footer` |
| `FAB` | `Fab` |
| `Appbar`, `BottomNavigation` | `Header`, `AppShell` |

## What doesn't map

- **Utility classes.** Patine isn't Tailwind. Classes can stay on the app's own views; on Patine components they do nothing.
- **Colors by shade** (`blue.500`). Take the role: `primary`, `surface`, `textSecondary`.
- **Navigation.** Expo Router and React Navigation stay. Patine draws the header and the bars, not the routes.
- **Something Patine doesn't have.** Keep the old one, tell the person, and don't build a copy quietly.

## 4. Take the old one out

Only when `grep` finds no import of it: remove the package, its provider, its theme, its Babel and Metro settings, and packages only it needed. Build for every platform once after that.

## Updating patine-ui itself

Read `get_component_docs("Upgrading")`, or https://patine.dev/docs/getting-started/upgrade, for the versions between yours and the new one. Update, run `check` on the whole app, and fix by its `Fix:` lines: it reads the props of the version that's installed.

## Check your own work

- [ ] Every control on your list still works. Say which you pressed and which you only read.
- [ ] No screen mixes the two libraries' buttons or fields.
- [ ] `check` and `tsc` are clean, and the app's own tests pass.
- [ ] Nothing was dropped quietly. What changed for people is in your report.
