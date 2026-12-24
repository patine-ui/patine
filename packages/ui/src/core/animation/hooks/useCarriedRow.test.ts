import { renderHook } from '@testing-library/react-native';

import { lightTheme } from '@/core/theme/theme.constants';
import { useCarriedRow } from './useCarriedRow';
import { useCarry } from './useCarry';

let mockStill = false;
jest.mock('./useReducedMotion', () => ({ useReducedMotion: () => mockStill }));

const no = () => undefined;
const setup = async () => {
  const { result, rerender } = await renderHook(
    ({ grabbed }: { grabbed: string | null }) => {
      const list = useCarry({
        keys: ['a', 'b'],
        locked: [false, false],
        start: 0,
        gap: 0,
        springs: lightTheme.motion.springs,
        grabbed,
        onLift: no,
        onPass: no,
        onReturn: no,
        onLand: no,
        onHold: no,
      });
      return useCarriedRow(list.carry, { id: 'a', index: 0, count: 2, free: true, whole: true, grabbed: grabbed === 'a' });
    },
    { initialProps: { grabbed: null as string | null } }
  );
  result.current.onSize({ width: 200, height: 50 });
  await rerender({ grabbed: 'a' });
  await rerender({ grabbed: 'a' });
  const moves = Object.assign({}, ...(result.current.bodyStyle.transform as object[]).slice(0, 5)) as Record<string, number>;
  return {
    up: result.current.up.get(),
    line: result.current.line.get(),
    moves,
  };
};

it('comes off the list: it rises, draws in, and its line goes', async () => {
  const { up, line, moves } = await setup();
  expect(up).toBe(1);
  expect(line).toBe(0);
  expect(moves.translateY).toBe(-3);
  expect(moves.scaleX).toBeCloseTo(1 - 4 / 200);
});

it('only changes its face with reduce motion', async () => {
  mockStill = true;
  const { up, line, moves } = await setup();
  mockStill = false;
  expect(up).toBe(1);
  expect(line).toBe(0);
  expect(moves.translateY).toBeCloseTo(0);
  expect(moves.scaleX).toBe(1);
  expect(moves.scaleY).toBe(1);
});
