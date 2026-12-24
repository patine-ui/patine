import { type ReactNode, useState } from 'react';
import { Text } from 'react-native';

import { act, render, screen } from '@testing-library/react-native';

import type { LayoutDirection } from './theme.types';

jest.mock('@/core/core.constants', () => ({
  ...jest.requireActual('@/core/core.constants'),
  IS_WEB: true,
}));

// React Native Web's view with a `dir` hands every view below it a new direction object each time it renders.
const mockBoxes: (string | undefined)[] = [];
jest.mock('@/core/primitives/View', () => ({
  ...jest.requireActual('@/core/primitives/View'),
  View: ({ dir, children }: { dir?: string; children: ReactNode }) => {
    mockBoxes.push(dir);
    return children;
  },
}));

const { PatineProvider, ThemeScope } = require('./ThemeProvider') as typeof import('./ThemeProvider');

const OVERRIDE = { radius: { md: 3 } };
let update: (next: { word: string; dir: LayoutDirection }) => void;

const App = () => {
  const [{ word, dir }, set] = useState<{ word: string; dir: LayoutDirection }>({ word: 'one', dir: 'ltr' });
  update = set;
  return (
    <PatineProvider dir={dir}>
      <Text>{word}</Text>
      <ThemeScope theme={OVERRIDE}>
        <Text>{`${word} inside`}</Text>
      </ThemeScope>
    </PatineProvider>
  );
};

describe('the direction box on the web', () => {
  it('renders again for a new direction only, while what is inside keeps up', async () => {
    await render(<App />);
    expect(mockBoxes).toEqual(['ltr', 'ltr']);

    await act(async () => update({ word: 'two', dir: 'ltr' }));
    screen.getByText('two');
    screen.getByText('two inside');
    expect(mockBoxes).toEqual(['ltr', 'ltr']);

    await act(async () => update({ word: 'three', dir: 'rtl' }));
    screen.getByText('three inside');
    expect(mockBoxes).toEqual(['ltr', 'ltr', 'rtl', 'rtl']);
  });

  it("follows the page's dir when it changes, with one observer for the app", async () => {
    const page = { documentElement: { dir: 'ltr' } };
    const seen: (() => void)[] = [];
    const disconnect = jest.fn();
    class Observer {
      constructor(then: () => void) {
        seen.push(then);
      }
      observe = jest.fn();
      disconnect = disconnect;
    }
    Object.assign(globalThis, { document: page, MutationObserver: Observer });
    const { unmount } = await render(
      <PatineProvider>
        <ThemeScope theme={OVERRIDE}>
          <Text>inside</Text>
        </ThemeScope>
      </PatineProvider>
    );
    mockBoxes.length = 0;
    page.documentElement.dir = 'rtl';
    await act(async () => seen[0]?.());
    expect(mockBoxes).toEqual(['rtl', 'rtl']);
    expect(seen).toHaveLength(1);
    await unmount();
    expect(disconnect).toHaveBeenCalledTimes(1);
    Object.assign(globalThis, { document: undefined, MutationObserver: undefined });
  });
});
