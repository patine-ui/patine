import { Text } from 'react-native';

import { render, screen } from '@testing-library/react-native';

import { FieldSheetContext } from './hooks/useFieldSheet';
import { PickerSheet } from './PickerSheet';
import { SheetContent } from './SheetContent';
import type { FieldPresentation } from './sheet.types';

const ANCHOR = {
  x: 16,
  y: 100,
  width: 300,
  height: 48,
};

const show = (presentation: FieldPresentation) =>
  render(
    <FieldSheetContext.Provider value={{ presentation, anchor: ANCHOR }}>
      <PickerSheet open onOpenChange={jest.fn()} onConfirm={jest.fn()} title="Pick">
        <SheetContent>
          <Text>Body</Text>
        </SheetContent>
      </PickerSheet>
    </FieldSheetContext.Provider>
  );

/** The scrollers around a text. */
const scrollersOf = (text: string) => {
  const found: unknown[] = [];
  for (let node = screen.getByText(text).parent; node; node = node.parent) {
    if (String(node.type) === 'RCTScrollView') found.push(node);
  }
  return found;
};

describe('SheetContent', () => {
  it.each(['bottomSheet', 'modal'] as const)('scrolls in a %s, with the buttons outside what scrolls', async (presentation) => {
    await show(presentation);
    expect(scrollersOf('Body')).toHaveLength(1);
    expect(scrollersOf('Done')).toHaveLength(0);
  });

  it('adds no scroller of its own to a dropdown, which has one, or inline, where the page scrolls', async () => {
    const { unmount } = await show('dropdown');
    expect(scrollersOf('Body')).toHaveLength(1);
    await unmount();
    await show('inline');
    expect(scrollersOf('Body')).toHaveLength(0);
  });
});
