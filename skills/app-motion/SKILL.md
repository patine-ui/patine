---
name: app-motion
description: Design and build motion and gestures for React Native, Expo and web interfaces. Use when adding or fixing an animation, transition, spring, swipe, drag, sheet, press feedback, loading motion or haptics, or when something feels stiff, slow, janky, bouncy or lifeless. Gives which motion to use, durations and springs with numbers, Reanimated and Gesture Handler code, reduced motion, and a checklist.
license: MIT
metadata:
  homepage: https://patine.dev
---

# Motion that means something

Motion has four jobs: **answer** a touch, show **where** something came from or went, show **what changed**, and carry a **finger's** movement on. If it does none of these, leave it out. The more often people see it, the less of it there should be: something seen fifty times a day gets a press and nothing else.

## How long

| What | Time | Curve |
| --- | --- | --- |
| Press down | 80 to 120 ms | ease out |
| Hover, color, a check mark | 120 to 180 ms | ease out |
| Small thing appears: menu, tooltip, toast | 180 to 240 ms | ease out |
| Sheet, page, large surface | 280 to 400 ms | spring without bounce |
| Leaving | two thirds of the way in | ease in, or just fade |
| Anything over 500 ms | only once, for a real event | |

- What comes in slows down as it lands (ease out). `linear` is for spinners and progress only.
- Ease in on arrival feels late: the first frames are where people decide whether the app heard them.
- **Answer within 100 ms.** Show the press at once, even when the result takes seconds.
- Stagger at most 5 items, 30 to 40 ms apart, then the rest together.

## Springs

Use a spring for anything a finger can touch, because it takes over from the speed the finger had. Use a timing for color and opacity.

| Feel | `dampingRatio` | `duration` | For |
| --- | --- | --- | --- |
| Snap | 1 | 200 | Presses, picks, toggles |
| Settle | 0.8 | 350 | Something let go of; one soft overshoot |
| Heavy | 1 | 450 | Sheets, cards, pages |

Under 0.7 it wobbles: a toy, not a tool. In Reanimated 4 set `duration` with `dampingRatio`, **or** `stiffness` with `damping`. Don't mix the two sets.

## Gestures

1. **Follow the finger exactly**, 1:1, from the point it touched. No easing while it's down.
2. **Hand the speed over** on release: pass `velocity` to the spring.
3. **Decide by where it's heading**, not where it is: `position + velocity * 0.15` past halfway goes on, otherwise back.
4. **Resist at the ends**: past a limit, move a third of what the finger does.
5. **Let it be caught.** A new touch stops the motion where it is and carries on from there.
6. **Give it a second way**: a button or a menu does what each swipe or drag does (WCAG 2.5.7).
7. Claim only your own direction: `activeOffsetX([-10, 10])` with `failOffsetY([-10, 10])` keeps the list scrolling.

```tsx
const x = useSharedValue(0);
const start = useSharedValue(0);

const pan = Gesture.Pan()
  .activeOffsetX([-10, 10])
  .failOffsetY([-10, 10])
  .onBegin(() => {
    cancelAnimation(x); // caught in flight
    start.set(x.get());
  })
  .onUpdate((e) => {
    x.set(Math.max(0, start.get() + e.translationX));
  })
  .onFinalize((e) => {
    const isLeaving = x.get() + e.velocityX * 0.15 > width / 2;
    x.set(
      withSpring(isLeaving ? width : 0, { velocity: e.velocityX, dampingRatio: 1, duration: 350 }, (done) => {
        if (done && isLeaving) scheduleOnRN(onClose); // from react-native-worklets
      })
    );
  });

const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));

// The second way, for people who can't swipe
<Pressable role="button" aria-label="Close" onPress={onClose} />
```

`onFinalize` rather than `onEnd`: a touch that caught it and never dragged has to let it go on too.

## Keep it at full speed

- Animate **`transform` and `opacity`**. `width`, `height`, `top` and `margin` run layout on every frame.
- Nothing per frame on the JS thread: no `setState` in `onUpdate`, no reading a shared value while rendering.
- Moving blur and large moving shadows are what drops frames on cheap Androids. Fade a still one instead.
- Reanimated's own guidance is about 100 animated components at once on a low-end Android and 500 on iOS. In a long list, animate only what's on screen.
- Judge it in a **release build on a slow phone**. Debug in a simulator tells you nothing, in either direction.
- On the web: CSS `transition` for hover and press.

## Reduced motion

Some people get dizzy or sick from movement. Reduce, don't remove: they still need to know what changed.

| Normally | With reduced motion |
| --- | --- |
| Slide, scale, parallax, spin | Fade, 150 ms, or no transition |
| Overshoot | None |
| Autoplay, loops, confetti | Still, with a way to start it |
| Following the finger | Stays: they are moving it |

Reanimated follows the system by default; `useReducedMotion()` lets you choose a fade instead. Web: `@media (prefers-reduced-motion: reduce)`. Anything that moves by itself for more than 5 seconds needs a way to pause it (WCAG 2.2.2).

## Haptics and sound

- A light tick for a pick, a firmer one for a change that lands, success or error for a result. Nothing on scroll or plain navigation.
- At the **moment it happens**, not after the animation, and never as the only sign.
- Sound is off by default.

## Wrong and right

```tsx
// Wrong: runs layout every frame, bounces, and can't be caught
Animated.timing(height, { toValue: 300, duration: 800, easing: Easing.bounce, useNativeDriver: false }).start();

// Right: the sheet already has its size, and it moves
y.set(withSpring(0, { dampingRatio: 1, duration: 400 }));
```

## Check your own work

- [ ] Say in a few words what each motion tells. No words: remove it.
- [ ] Press the control ten times fast. Nothing queues up, jumps or waits.
- [ ] Grab it halfway. It stops under the finger. Let go without moving, and it goes on.
- [ ] Turn on Reduce Motion. Nothing slides, and everything can still be understood.
- [ ] Every swipe has a button that does the same.
- [ ] A release build on a slow phone keeps up.

## With Patine

Its components already move, tick and respect reduced motion: don't wrap them in animations of your own or call haptics in their handlers. `motion.springs` in the theme changes how the whole app feels.

## Sources

[Apple: Motion](https://developer.apple.com/design/human-interface-guidelines/motion) · [Reanimated: withSpring](https://docs.swmansion.com/react-native-reanimated/docs/animations/withSpring/) · [Reanimated: performance](https://docs.swmansion.com/react-native-reanimated/docs/guides/performance/) · [WCAG 2.2](https://www.w3.org/TR/WCAG22/) · [Response times](https://www.nngroup.com/articles/response-times-3-important-limits/). The durations and springs in the tables are our own practice.
