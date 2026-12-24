import { renderHook } from '@testing-library/react-native';
import type { SharedValue } from 'react-native-reanimated';

import { useBlinkStyle } from './useBlinkStyle';
import { useStrokeStyle } from './useStrokeStyle';
import { useSweepStyle } from './useSweepStyle';

let mockTurn = 0;
jest.mock('./useTurning', () => ({ useTurning: () => ({ get: () => mockTurn }) }));

const at = async <T>(turn: number, hook: () => T) => {
  mockTurn = turn;
  return (await renderHook(hook)).result.current;
};

it('blinks a caret on for the first half of its turn, and off for the second', async () => {
  expect(await at(0, useBlinkStyle)).toEqual({ opacity: 1 });
  expect(await at(0.49, useBlinkStyle)).toEqual({ opacity: 1 });
  expect(await at(0.5, useBlinkStyle)).toEqual({ opacity: 0 });
});

it('sweeps from before the start of the track to past its end', async () => {
  const start = async (turn: number) => Number.parseFloat(String((await at(turn, () => useSweepStyle(true, 0.4))).start));
  expect(await start(0)).toBeCloseTo(-40);
  expect(await start(0.5)).toBeCloseTo(30);
  expect(await start(1)).toBeCloseTo(100);
});

it('draws a stroke during its own part only', async () => {
  const drawn = async (value: number) =>
    (await at(0, () => useStrokeStyle({ get: () => value } as SharedValue<number>, { from: 0.4, to: 1, angle: '45deg', x: 3, y: 9 })))
      .transform;
  expect(await drawn(0.2)).toEqual([{ translateX: 3 }, { translateY: 9 }, { rotate: '45deg' }, { scaleX: 0 }]);
  expect(await drawn(1)).toEqual([{ translateX: 3 }, { translateY: 9 }, { rotate: '45deg' }, { scaleX: 1 }]);
});
