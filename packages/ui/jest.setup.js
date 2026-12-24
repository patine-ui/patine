// Reanimated's own mock: springs land at once and styles are worked out on render. Its shared values are made anew on every
// render, so they're kept here, as the real ones are; and a spring says it has landed a moment later, never during the call.
jest.mock('react-native-reanimated', () => {
  const { useState } = require('react');
  const mock = require('react-native-reanimated/mock');
  return {
    ...mock,
    withSpring: (target, _config, onEnd) => {
      if (onEnd) setTimeout(() => onEnd(true), 0);
      return target;
    },
    makeMutable: mock.useSharedValue,
    useSharedValue: (initial) => useState(() => mock.useSharedValue(initial))[0],
  };
});
