// Reanimated's own mock: springs land at once and styles are worked out on render. Its shared values are made anew on every
// render, so they're kept here, as the real ones are.
jest.mock('react-native-reanimated', () => {
  const { useState } = require('react');
  const mock = require('react-native-reanimated/mock');
  return {
    ...mock,
    useSharedValue: (initial) => useState(() => mock.useSharedValue(initial))[0],
  };
});
