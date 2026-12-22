import type { ReactElement } from 'react';

import { fireEvent, render, screen } from '@testing-library/react-native';

import { ToggleGroup, ToggleGroupItem } from '@/actions/button/ToggleGroup';
import { PatineProvider } from '@/core/theme/ThemeProvider';
import { Accordion, AccordionItem, AccordionTrigger } from '@/display/accordion';
import { RadioGroup } from '@/inputs/radio/RadioGroup';
import { RadioGroupItem } from '@/inputs/radio/RadioGroupItem';
import { ChipGroup } from '@/inputs/segmented/ChipGroup';
import { SegmentedControl } from '@/inputs/segmented/SegmentedControl';
import { Tabs, TabsList, TabsTrigger } from '@/navigation/tabs';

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
const toToggles = (options: typeof OPTIONS) =>
  options.map((option) => ({
    ...option,
    'aria-label': option.label,
  }));
const TOGGLES = toToggles(OPTIONS);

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
  const groups: [string, (value?: string, options?: typeof OPTIONS) => ReactElement][] = [
    ['RadioGroup', (value, options = OPTIONS) => <RadioGroup options={options} defaultValue={value} />],
    ['SegmentedControl', (value, options = OPTIONS) => <SegmentedControl items={options} defaultValue={value} />],
    ['ChipGroup', (value, options = OPTIONS) => <ChipGroup items={options} defaultValue={value} />],
    ['ToggleGroup', (value, options = OPTIONS) => <ToggleGroup type="single" items={toToggles(options)} defaultValue={value} />],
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

  it.each(groups)('%s lets Tab in again after the item with focus is removed', async (_, group) => {
    await render(group('month'));
    await fireEvent(screen.getByLabelText('Month'), 'focus');
    await screen.rerender(group('month', OPTIONS.slice(0, 2)));
    expect(['Day', 'Week'].filter((name) => screen.getByLabelText(name).props.tabIndex !== -1)).toEqual(['Week']);
  });

  const parts: [string, (props: { onFocus: () => void; onBlur: () => void; ref: (node: unknown) => void }) => ReactElement][] = [
    [
      'RadioGroupItem',
      (props) => (
        <RadioGroup defaultValue="week">
          <RadioGroupItem value="week" label="Week" />
          <RadioGroupItem value="month" label="Month" {...props} />
        </RadioGroup>
      ),
    ],
    [
      'ToggleGroupItem',
      (props) => (
        <ToggleGroup type="single" defaultValue="week">
          <ToggleGroupItem value="week" aria-label="Week" />
          <ToggleGroupItem value="month" aria-label="Month" {...props} />
        </ToggleGroup>
      ),
    ],
    [
      'TabsTrigger',
      (props) => (
        <Tabs defaultValue="week">
          <TabsList>
            <TabsTrigger value="week" aria-label="Week">
              Week
            </TabsTrigger>
            <TabsTrigger value="month" aria-label="Month" {...props}>
              Month
            </TabsTrigger>
          </TabsList>
        </Tabs>
      ),
    ],
    [
      'AccordionTrigger',
      (props) => (
        <Accordion type="single">
          <AccordionItem value="month">
            <AccordionTrigger aria-label="Month" {...props}>
              Month
            </AccordionTrigger>
          </AccordionItem>
        </Accordion>
      ),
    ],
  ];

  it.each(parts)("%s runs the caller's focus handlers and ref along with its own", async (name, part) => {
    const onFocus = jest.fn();
    const onBlur = jest.fn();
    const ref = jest.fn();
    await render(part({ onFocus, onBlur, ref }));
    await fireEvent(screen.getByLabelText('Month'), 'focus');
    expect(onFocus).toHaveBeenCalledTimes(1);
    expect(ref).toHaveBeenCalledWith(expect.anything());
    if (name !== 'AccordionTrigger') {
      expect(screen.getByLabelText('Month').props.tabIndex).not.toBe(-1);
      expect(screen.getByLabelText('Week').props.tabIndex).toBe(-1);
    }
    await fireEvent(screen.getByLabelText('Month'), 'blur');
    expect(onBlur).toHaveBeenCalledTimes(1);
  });
});
