import type { ReactElement } from 'react';

import { fireEvent, render, screen } from '@testing-library/react-native';

import { ToggleGroup } from '@/actions/button/ToggleGroup';
import { PatineProvider } from '@/core/theme/ThemeProvider';
import { RadioGroup } from '@/inputs/radio/RadioGroup';
import { ChipGroup } from '@/inputs/segmented/ChipGroup';
import { SegmentedControl } from '@/inputs/segmented/SegmentedControl';

jest.mock('@/core/core.constants', () => ({
  ...jest.requireActual('@/core/core.constants'),
  IS_WEB: true,
}));
// The renderer has no DOM: items here mount in the order they're read.
jest.mock('@/core/a11y/keyboard.utils', () => ({
  ...jest.requireActual('@/core/a11y/keyboard.utils'),
  inDocumentOrder: (items: readonly unknown[]) => items,
}));

const OPTIONS = [
  { value: 'day', label: 'Day', disabled: true },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
];
const TOGGLES = OPTIONS.map((option) => ({
  ...option,
  'aria-label': option.label,
}));

const press = (name: string, key: string) =>
  fireEvent(screen.getByLabelText(name), 'keyDown', {
    nativeEvent: { key },
    preventDefault: jest.fn(),
    stopPropagation: jest.fn(),
    target: 1,
    currentTarget: 2,
  });

const stops = () => ['Day', 'Week', 'Month'].filter((name) => screen.getByLabelText(name).props.tabIndex !== -1);

describe('one Tab stop in a group', () => {
  const groups: [string, (value?: string) => ReactElement][] = [
    ['RadioGroup', (value) => <RadioGroup options={OPTIONS} defaultValue={value} />],
    ['SegmentedControl', (value) => <SegmentedControl items={OPTIONS} defaultValue={value} />],
    ['ChipGroup', (value) => <ChipGroup items={OPTIONS} defaultValue={value} />],
    ['ToggleGroup', (value) => <ToggleGroup type="single" items={TOGGLES} defaultValue={value} />],
  ];

  it.each(groups)('%s stops at the selected item, or the first enabled one', async (_, group) => {
    await render(group('month'));
    expect(stops()).toEqual(['Month']);
    await screen.unmount();
    await render(group());
    expect(stops()).toEqual(['Week']);
  });

  it('selects as the arrow keys move through radios and segments, skipping disabled items', async () => {
    const onValueChange = jest.fn();
    await render(<SegmentedControl items={OPTIONS} defaultValue="month" onValueChange={onValueChange} />);
    await press('Month', 'ArrowRight');
    expect(onValueChange).toHaveBeenLastCalledWith('week', OPTIONS[1]);
    expect(stops()).toEqual(['Week']);
    await press('Week', 'End');
    expect(onValueChange).toHaveBeenLastCalledWith('month', OPTIONS[2]);
  });

  it('swaps left and right in a right-to-left layout', async () => {
    const onValueChange = jest.fn();
    const items = [...OPTIONS, { value: 'year', label: 'Year' }];
    await render(
      <PatineProvider dir="rtl">
        <SegmentedControl items={items} defaultValue="month" onValueChange={onValueChange} />
      </PatineProvider>
    );
    await press('Month', 'ArrowLeft');
    expect(onValueChange).toHaveBeenLastCalledWith('year', items[3]);
  });

  it('moves through toggles without pressing them, and Tab stops where focus is', async () => {
    const onValueChange = jest.fn();
    await render(<ToggleGroup type="multiple" items={TOGGLES} defaultValue={['month']} onValueChange={onValueChange} />);
    await press('Week', 'ArrowRight');
    expect(onValueChange).not.toHaveBeenCalled();
    await fireEvent(screen.getByLabelText('Month'), 'focus');
    expect(stops()).toEqual(['Month']);
    await fireEvent(screen.getByLabelText('Month'), 'blur');
    expect(stops()).toEqual(['Week']);
  });
});
