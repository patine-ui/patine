---
name: app-accessibility
description: Make React Native, Expo and web interfaces work with screen readers, keyboards, large text and limited movement or sight. Use when building or reviewing any custom control, dialog, form, icon button, gesture or live update, or when asked about accessibility, a11y, WCAG, VoiceOver, TalkBack, ARIA, focus or contrast. Gives names, roles and states in code, focus rules, target sizes, what differs on iOS, Android and web, and tests to run.
license: MIT
metadata:
  homepage: https://patine.dev
---

# Everyone can use it

Accessibility is how a control works, not a layer on top. For each control, answer four questions: **what is it called, what is it, what state is it in, and how do I use it without seeing or without touching?**

## Name, role, state

```tsx
// Wrong: announced as nothing, or as "image"
<Pressable onPress={toggle}><Icon name="heart" /></Pressable>

// Right: "Save Harbor House, switch, on"
<Pressable role="switch" aria-label="Save Harbor House" aria-checked={isSaved} onPress={toggle}>
  <Icon name="heart" />
</Pressable>
```

- **Name**: what it does, and to which thing. Ten buttons called "Remove" are ten riddles: "Remove desk lamp".
- Don't put the role in the name ("Save button"), or a state that `aria-checked`, `aria-selected` or `aria-expanded` says.
- The name has to contain the words that are visible, so that people who speak to their phone can say what they see.
- **A row that is one thing is one stop.** Put the press and the name on the row. If it also holds a switch, let the row be the switch.
- Decoration is hidden: `aria-hidden`. A picture that says something gets `alt` with what it says here, not "image of".
- On the web use the real element: `button`, `a href`, `input`, `dialog`. It brings the keyboard with it.
- A title has `role="heading"`. People jump between them.

## Touch and pointer

- Targets **44 by 44** points on iOS, 48 on Android. A small icon gets `hitSlop` or padding. The floor on the web is 24 by 24 CSS pixels (WCAG 2.5.8): a floor, not a goal.
- 8 between neighbors, so that a thumb doesn't hit two.
- Anything done by **swipe, drag, long press or shake** has a visible button too. In React Native, add `accessibilityActions` for the actions of a swiped row.
- Act on release, not on touch, so people can slide away to cancel.

## Keyboard and focus

- Everything works with Tab, Shift+Tab, Enter, Space, the arrows inside a group, and Escape.
- Focus is **always visible**: 2 thick, 3:1 against what's around it. Never `outline: none` without something better. A sticky header must not cover it.
- Order follows reading. Never a `tabIndex` above 0.
- **Dialog**: focus goes in, stays in, and returns to the button that opened it. Escape closes it.
- After something is deleted, move focus to the next item or the list's title, not to the top of the page.
- Opening a page or a step: put focus on its title.

## Tell what changed

A sighted person sees "Saved". Say it to the others too, without moving their focus.

| Where | How |
| --- | --- |
| Web | `role="status"` for news, `role="alert"` for problems. In the page before its text changes |
| Android | `aria-live="polite"` on the text that changes |
| iOS | `AccessibilityInfo.announceForAccessibility('Saved')`: there are no live regions |

- An error is said in text next to its field and joined to it (`aria-describedby` on the web), and focus goes to the first one.
- A toast that holds the only way to undo has to stay long enough, and the action has to exist elsewhere too.
- Loading: `aria-busy`, and say once that it's done. Not every percent.

## See and read

- Contrast 4.5:1 for text, 3:1 for large text, icons and the edges of controls.
- Never color alone. "Fields in red" isn't an instruction.
- Text to twice its size without loss. Never `allowFontScaling={false}`.
- Respect reduced motion, and nothing flashes more than three times a second.
- No time limit without a way to turn it off or extend it.
- Sign-in can be done by pasting and with a password manager. No puzzle as the only way in (WCAG 3.3.8).

## What differs between platforms

- `aria-modal` keeps VoiceOver in a dialog on iOS. On Android, hide what's behind it with `importantForAccessibility="no-hide-descendants"`.
- `accessibilityElementsHidden` is iOS only. `aria-hidden` covers both.
- VoiceOver doesn't run in the iOS Simulator. Its Accessibility Inspector shows names and roles, but the real test is a phone.
- A parent with `accessible` hides all of its children from the screen reader. The usual reason a button "disappears".

## Test it, 10 minutes

1. **Keyboard only** (web): do the main task without the mouse.
2. **Screen reader**, eyes closed: VoiceOver or TalkBack on a phone. Swipe through the screen. Is each stop clear without the one before it?
3. **Largest text** in the system's settings.
4. **Grayscale**, then dark mode.
5. A tool such as axe on the web. Tools find a part of the problems: no findings doesn't mean it works.

## Check your own work

- [ ] Every control has a name that makes sense read alone, a role and its state.
- [ ] No target under 44, and each gesture has a button.
- [ ] Focus is visible everywhere, goes into a dialog and comes back.
- [ ] Every change that can be seen is also said, once.
- [ ] Errors are in words, by their field, and say how to fix them.
- [ ] Say which of the five tests you ran, and which you didn't. Never write "accessible" because the code looks right.

## With Patine

Roles, states, focus, 44 point targets and announcements are built in. What's left is yours: `aria-label` on icon buttons, `alt` on pictures, words that make sense alone, and the order of the screen.

## Sources

[WCAG 2.2](https://www.w3.org/TR/WCAG22/) · [ARIA patterns](https://www.w3.org/WAI/ARIA/apg/patterns/) · [React Native: Accessibility](https://reactnative.dev/docs/accessibility) · [Apple: Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility) · [Android: Accessibility](https://developer.android.com/guide/topics/ui/accessibility/principles)
