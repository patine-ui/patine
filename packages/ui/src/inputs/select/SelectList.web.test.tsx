import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { SelectList } from './SelectList';

jest.mock('@/core/core.constants', () => ({
  ...jest.requireActual('@/core/core.constants'),
  IS_WEB: true,
}));

const COLORS = ['Red', 'Green', 'Blue', 'Teal'].map((label) => ({
  label,
  value: label,
  disabled: label === 'Green',
}));

describe('SelectList on the web', () => {
  const onValueChange = jest.fn();
  beforeEach(() => onValueChange.mockClear());

  const press = async (node: ReturnType<typeof screen.getByLabelText>, event: 'keyPress' | 'keyDown', ...keys: string[]) => {
    for (const key of keys) await fireEvent(node, event, { nativeEvent: { key }, preventDefault: jest.fn(), stopPropagation: jest.fn() });
  };
  const optionAt = (id: string) => screen.getAllByRole('option').find((option) => option.props.id === id || option.props.nativeID === id);

  it('keeps focus in the search field, which points at the row the arrows are on', async () => {
    await render(<SelectList options={COLORS} searchable onValueChange={onValueChange} />);
    const field = () => screen.getByRole('combobox');
    expect(screen.getAllByRole('option').every((option) => option.props.tabIndex === -1)).toBe(true);
    expect(field().props['aria-activedescendant']).toBeUndefined();
    await press(field(), 'keyPress', 'ArrowDown', 'ArrowDown');
    expect(optionAt(field().props['aria-activedescendant'])?.props.accessibilityLabel).toBe('Blue');
    await press(field(), 'keyPress', 'Enter');
    expect(onValueChange).toHaveBeenCalledWith('Blue', COLORS[2]);
  });

  it('picks the first match with Enter', async () => {
    await render(<SelectList options={COLORS} searchable onValueChange={onValueChange} />);
    await fireEvent.changeText(screen.getByRole('combobox'), 'te');
    await press(screen.getByRole('combobox'), 'keyPress', 'Enter');
    expect(onValueChange).toHaveBeenCalledWith('Teal', COLORS[3]);
  });

  it('is the Tab stop itself without a search field', async () => {
    await render(<SelectList options={COLORS} aria-label="Color" onValueChange={onValueChange} />);
    const list = screen.getByLabelText('Color');
    expect(list.props.tabIndex).toBe(0);
    await fireEvent(list, 'focus');
    await press(list, 'keyDown', 'ArrowDown', ' ');
    await act(async () => {});
    expect(onValueChange).toHaveBeenCalledWith('Blue', COLORS[2]);
  });
});
