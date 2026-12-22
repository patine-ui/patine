import type { ReactNode } from 'react';
import type { HostInstance } from 'react-native';

import { renderHook } from '@testing-library/react-native';

import { PatineProvider } from '@/core/theme/ThemeProvider';
import { useMeasure } from './useMeasure';

// A cell in a 1000pt row, 300pt in from its start, in a 400pt viewport.
const content = { clientWidth: 1000 };
const scroller = {
  tagName: 'RN:ScrollView',
  scrollLeft: 100,
  clientWidth: 400,
  firstElementChild: content,
  parentElement: null,
};
const cell = {
  parentElement: scroller,
  measureInWindow: (done: (x: number, y: number, width: number, height: number) => void) => done(50, 20, 80, 40),
} as unknown as HostInstance;

const measuredX = async (dir: 'ltr' | 'rtl') => {
  const wrapper = ({ children }: { children: ReactNode }) => <PatineProvider dir={dir}>{children}</PatineProvider>;
  const { result } = await renderHook(() => useMeasure(), { wrapper });
  const onMeasure = jest.fn();
  result.current(cell, onMeasure);
  return onMeasure.mock.calls[0][0].x;
};

describe('useMeasure', () => {
  it('corrects the box in a right-to-left row on iOS, and only there', async () => {
    expect(await measuredX('ltr')).toBe(50);
    expect(await measuredX('rtl')).toBe(50 + 2 * 100 - (1000 - 400));
  });
});
