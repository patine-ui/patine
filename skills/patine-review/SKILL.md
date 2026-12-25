---
name: patine-review
description: Review and finish a screen built with Patine UI (patine-ui) before calling it done. Use after building or changing a screen with patine-ui, when asked to review, polish, fix or improve one, or when a screen works but feels unfinished, generic, broken in dark mode or wrong on a tablet or desktop. Finds controls that do nothing, missing states, layout and accessibility problems, and fixes them.
license: MIT
metadata:
  homepage: https://patine.dev
---

# Finish a Patine screen

Code that compiles isn't a finished screen. Go through these in order, fix as you go, and report what you couldn't check.

## 1. The tools

```sh
npx -y @patine-ui/mcp check src/screens/Trips.tsx
npx tsc --noEmit
```

Fix the warnings too. `dead-control`, `no-toaster` and `generic-look` are warnings because the code runs, not because they're small.

## 2. Every control

List every button, row, switch, link and icon on the screen, and write next to each what happens. Each is one of:

- **Works**: it changes something people can see, or opens something real.
- **Leaves the screen**: it calls a prop (`onOpen`), and whoever uses the screen passes a real one. Follow it to the end.
- **Nothing**: a toast with its own name, an empty function, state nobody reads. **Build it or take it out.** Never leave it "for later" without saying so.

## 3. Every state

| Ask | If not |
| --- | --- |
| What shows while it loads? | `Skeleton` in the shape of the rows |
| What if it fails? | `Alert` with what happened and a retry |
| What with nothing in it? | `EmptyState` with the button that starts it |
| What if a search finds nothing? | Its own `EmptyState`, with a way to clear |
| What if saving fails? | `Button status="error"`, and the words stay |
| Can deleting be undone? | `toast` with Undo, or `AlertDialog` before |

Make each one happen once. A state you didn't see isn't done.

## 4. Every size

At 390, 840 and 1440 wide, light and dark:

- The page is painted: `background="background"` on the root. Without it, dark mode writes light text on white.
- Safe areas: nothing under the clock or the home bar, and no inset added twice.
- At 1440 the content stops growing (`Container`), or a second pane shows up.
- The keyboard covers neither the field nor the button.

## 5. The look

- Is the theme the app's own? If it's still the default, use the `patine-theme` skill or `make_theme`.
- One filled button. One thing that leads. Text from the leading edge.
- No icon in a circle over a slogan. Real words and awkward sample data.
- No component styled by hand to look different from its neighbors.

## 6. Without eyes or hands

- Each icon button has an `aria-label` that says what and to which thing.
- Each picture has `alt`.
- Each swipe has another way.
- On the web: the main task with the keyboard only.

## Report

Say it like this, short and true:

> Fixed: Sign out asks first; the list has a failed state; two panes from 840.
> Left out: "Export", there's nothing to export yet.
> Not checked: a real iPhone, TalkBack.

Never say you looked at a screen when you only read its code.
