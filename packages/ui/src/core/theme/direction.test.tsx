import { type ReactNode, useEffect } from 'react';
import { I18nManager, Text } from 'react-native';

import { render, screen } from '@testing-library/react-native';

import { Modal } from '@/core/primitives/Modal';
import { VirtualList } from '@/core/primitives/VirtualList';
import { PatineProvider, ThemeScope } from './ThemeProvider';
import type { LayoutDirection } from './theme.types';
import { getSystemDirection } from './theme.utils';

type Node = ReturnType<typeof screen.toJSON>;

/** Yoga's own rule: the nearest view with a `direction` decides, except that `display: 'contents'` hands nothing down. */
const layoutDirection = (text: string) => {
  let found: string | undefined;
  const visit = (node: Node | string, dir: string) => {
    if (node === null) return;
    if (typeof node === 'string') {
      if (node === text) found = dir;
      return;
    }
    const style = Object.assign({}, ...[node.props.style].flat(9).filter(Boolean));
    const own = style.display === 'contents' ? dir : (style.direction ?? dir);
    for (const child of node.children ?? []) visit(child as Node | string, own);
  };
  for (const root of [screen.toJSON()].flat()) visit(root as Node, getSystemDirection());
  return found;
};

/** How many views around the text make a box of their own. */
const boxes = () => {
  let count = 0;
  for (let node = screen.getByText('Hi').parent; node; node = node.parent) {
    if (typeof node.type === 'string' && node.props.style?.direction) count++;
  }
  return count;
};

const App = ({ onMount }: { onMount: () => void }) => {
  useEffect(() => onMount(), [onMount]);
  return <Text>Hi</Text>;
};

const inSystem = (dir: LayoutDirection) => jest.replaceProperty(I18nManager, 'isRTL', dir === 'rtl');

describe("the provider's direction on iOS and Android", () => {
  afterEach(() => jest.restoreAllMocks());

  it.each([
    ['ltr', 'ltr', 0],
    ['ltr', 'rtl', 1],
    ['rtl', 'ltr', 1],
    ['rtl', 'rtl', 0],
  ] as const)('in a %s app, dir="%s" lays out that way, in %i extra boxes, in modals too', async (system, dir, extra) => {
    inSystem(system);
    const { rerender } = await render(
      <PatineProvider dir={dir}>
        <Text>Hi</Text>
      </PatineProvider>
    );
    expect(layoutDirection('Hi')).toBe(dir);
    expect(boxes()).toBe(extra);
    await rerender(
      <PatineProvider dir={dir}>
        <Modal visible>
          <Text>Hi</Text>
        </Modal>
      </PatineProvider>
    );
    expect(layoutDirection('Hi')).toBe(dir);
  });

  it('adds nothing without a `dir`', async () => {
    await render(
      <PatineProvider>
        <Text>Hi</Text>
      </PatineProvider>
    );
    expect(screen.toJSON()).toMatchObject({ type: 'Text' });
  });

  it('is handed down to a provider without one, and turned back by a provider with another', async () => {
    const inside = (dir: LayoutDirection | undefined, children: ReactNode) => (
      <PatineProvider dir="rtl">
        <PatineProvider dir={dir}>
          <ThemeScope theme={{ radius: { sm: 2 } }}>{children}</ThemeScope>
        </PatineProvider>
      </PatineProvider>
    );
    const { rerender } = await render(inside(undefined, <Text>Hi</Text>));
    expect(layoutDirection('Hi')).toBe('rtl');
    expect(boxes()).toBe(1);
    await rerender(inside('ltr', <Text>Hi</Text>));
    expect(layoutDirection('Hi')).toBe('ltr');
  });

  it('keeps the app mounted when the language changes direction', async () => {
    const mounted = jest.fn();
    const { rerender } = await render(
      <PatineProvider dir="ltr">
        <App onMount={mounted} />
      </PatineProvider>
    );
    await rerender(
      <PatineProvider dir="rtl">
        <App onMount={mounted} />
      </PatineProvider>
    );
    expect(layoutDirection('Hi')).toBe('rtl');
    expect(mounted).toHaveBeenCalledTimes(1);
  });

  it('draws every cell of a sideways list laid out against the system, which FlatList would window from the wrong end', async () => {
    const list = (dir: LayoutDirection) => (
      <PatineProvider dir={dir}>
        <VirtualList horizontal data={Array.from({ length: 40 }, (_, i) => `row ${i}`)} renderItem={({ item }) => <Text>{item}</Text>} />
      </PatineProvider>
    );
    const { unmount } = await render(list('ltr'));
    expect(screen.queryByText('row 39')).toBeNull();
    await unmount();
    await render(list('rtl'));
    expect(screen.getByText('row 39')).toBeTruthy();
  });
});
