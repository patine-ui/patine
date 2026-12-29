import { StyleSheet } from 'react-native';

import { fireEvent, render, screen } from '@testing-library/react-native';

import { Text } from '@/core/primitives/Text';
import { darkTheme, lightTheme } from '@/core/theme/theme.constants';
import { ChipGroup } from './ChipGroup';
import { SegmentedControl } from './SegmentedControl';
import { themed } from './segmented.styles';

const items = [
  { label: 'Day', value: 'day' },
  { label: 'Week', value: 'week' },
];

const radiusOf = (testID: string) => StyleSheet.flatten(screen.getByTestId(testID).props.style).borderRadius;

describe('SegmentedControl and ChipGroup', () => {
  it('draws a rounded track for the segmented control, and no track for chips', async () => {
    await render(<SegmentedControl items={items} value="day" testID="segmented" />);
    expect(radiusOf('segmented')).toBeGreaterThan(0);
    await render(<ChipGroup items={items} value="day" testID="chips" />);
    expect(radiusOf('chips')).toBeUndefined();
    expect(screen.getByLabelText('Day').props.accessibilityState).toMatchObject({ checked: true });
  });

  it('keeps its own selection from defaultValue, and reports each pick', async () => {
    const onValueChange = jest.fn();
    await render(<SegmentedControl items={items} defaultValue="day" onValueChange={onValueChange} />);
    expect(screen.getByLabelText('Day').props.accessibilityState).toMatchObject({ checked: true });
    await fireEvent.press(screen.getByLabelText('Week'));
    expect(onValueChange).toHaveBeenCalledWith('week', items[1]);
    expect(screen.getByLabelText('Week').props.accessibilityState).toMatchObject({ checked: true });
  });

  it.each([
    ['light', lightTheme],
    ['dark', darkTheme],
  ])('fills the chosen chip with the primary in %s, and keeps its width', async (_, theme) => {
    const sheet = themed(theme);
    expect(sheet.chipOn).toEqual({
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primaryText,
    });
    expect(sheet.labelOn.color).toBe(theme.colors.onPrimary);
    await render(<ChipGroup items={items} value="day" />);
    const weightOf = (word: string) => StyleSheet.flatten(screen.getByText(word).props.style).fontWeight;
    expect(weightOf('Day')).toBe(weightOf('Week'));
  });

  it('writes what the app draws on the chosen chip in the colour the fill can carry', async () => {
    await render(<ChipGroup items={items} value="day" renderItem={({ item }) => <Text>{item.label}</Text>} />);
    expect(StyleSheet.flatten(screen.getByText('Day').props.style).color).toBe(lightTheme.colors.onPrimary);
    expect(StyleSheet.flatten(screen.getByText('Week').props.style).color).toBe(lightTheme.colors.text);
  });

  it('lets a multiple chip group combine filters, adding and removing each', async () => {
    const onValueChange = jest.fn();
    await render(<ChipGroup type="multiple" items={items} defaultValue={['day']} onValueChange={onValueChange} testID="filters" />);
    expect(screen.getByTestId('filters').props.role).toBe('group');
    expect(screen.getByLabelText('Day').props.role).toBe('checkbox');
    await fireEvent.press(screen.getByLabelText('Week'));
    expect(onValueChange).toHaveBeenLastCalledWith(['day', 'week'], items[1]);
    expect(screen.getByLabelText('Day').props.accessibilityState).toMatchObject({ checked: true });
    expect(screen.getByLabelText('Week').props.accessibilityState).toMatchObject({ checked: true });
    await fireEvent.press(screen.getByLabelText('Day'));
    expect(onValueChange).toHaveBeenLastCalledWith(['week'], items[0]);
    expect(screen.getByLabelText('Day').props.accessibilityState).toMatchObject({ checked: false });
  });

  it('writes the selected segment in the text colour, on a thumb lighter than its track in the dark', async () => {
    await render(<SegmentedControl items={items} value="day" />);
    expect(StyleSheet.flatten(screen.getByText('Day').props.style).color).toBe(lightTheme.colors.text);
    const dark = themed(darkTheme);
    expect(dark.thumb.backgroundColor).toBe(darkTheme.colors.ripple);
    expect(dark.track).toMatchObject({ backgroundColor: darkTheme.colors.surface });
  });
});
