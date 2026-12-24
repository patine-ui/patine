// Reanimated's own mock: springs land at once and styles are worked out on render. Its shared values are made anew on every
// render, so they're kept here, as the real ones are; and a spring says it has landed a moment later, never during the call.
jest.mock('react-native-reanimated', () => {
  const { useEffect, useState } = require('react');
  const mock = require('react-native-reanimated/mock');
  return {
    ...mock,
    withSpring: (target, _config, onEnd) => {
      if (onEnd) setTimeout(() => onEnd(true), 0);
      return target;
    },
    // A reaction looks at its value after each render, and is told what it saw the last time.
    useAnimatedReaction: (prepare, react) => {
      const seen = useState({ last: null })[0];
      useEffect(() => {
        const now = prepare();
        react(now, seen.last);
        seen.last = now;
      });
    },
    makeMutable: mock.useSharedValue,
    useSharedValue: (initial) => useState(() => mock.useSharedValue(initial))[0],
  };
});
