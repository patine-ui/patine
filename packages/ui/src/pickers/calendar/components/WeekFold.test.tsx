import { useEffect } from 'react';

import { act, render } from '@testing-library/react-native';

import { lightTheme } from '@/core/theme/theme.constants';
import { WeekFold } from './WeekFold';

const drawn = jest.fn();
const Weeks = ({ row }: { row: number | null }) => {
  // biome-ignore lint/correctness/useExhaustiveDependencies: once for each view it is drawn in.
  useEffect(() => drawn(row), []);
  return null;
};

const JANUARY_14 = new Date(2027, 0, 14);
const getFold = (folded: boolean) => (
  <WeekFold
    folded={folded}
    month={new Date(2027, 0, 1)}
    day={JANUARY_14}
    today={JANUARY_14}
    firstDayOfWeek={0}
    fixedWeeks
    rowHeight={44}
    spring={lightTheme.motion.springs.heavy}
  >
    {(row) => <Weeks row={row} />}
  </WeekFold>
);

it('draws the folded week in a view of its own, which never held the place the month was moved to', async () => {
  const { rerender } = await render(getFold(false));
  await rerender(getFold(true));
  await act(async () => new Promise<void>((resolve) => setTimeout(resolve, 1500)));
  expect(drawn.mock.calls).toEqual([[null], [2]]);
});
