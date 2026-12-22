import { fireEvent, render, screen } from '@testing-library/react-native';

import { Combobox } from './Combobox';

jest.mock('@/core/core.constants', () => ({
  ...jest.requireActual('@/core/core.constants'),
  IS_WEB: true,
}));

const CITIES = ['Lisbon', 'London', 'Milan'].map((label) => ({
  label,
  value: label,
  disabled: label === 'London',
}));

describe('Combobox on the web', () => {
  const field = () => screen.getByRole('combobox');
  const press = async (...keys: string[]) => {
    for (const key of keys) await fireEvent(field(), 'keyPress', { nativeEvent: { key }, preventDefault: jest.fn() });
  };
  const activeRow = () => {
    const id = field().props['aria-activedescendant'];
    return screen.getAllByRole('option').find((row) => row.props.id === id || row.props.nativeID === id)?.props.accessibilityLabel;
  };

  it('moves the highlight with the arrows past disabled rows, and picks it', async () => {
    const onValueChange = jest.fn();
    await render(<Combobox label="City" options={CITIES} onValueChange={onValueChange} />);
    expect(field().props['aria-expanded']).toBe(false);
    await press('ArrowDown');
    expect(field().props['aria-expanded']).toBe(true);
    expect(activeRow()).toBe('Lisbon');
    await press('ArrowDown');
    expect(activeRow()).toBe('Milan');
    await fireEvent(field(), 'submitEditing', { nativeEvent: {} });
    expect(onValueChange).toHaveBeenCalledWith('Milan', CITIES[2]);
    expect(field().props['aria-expanded']).toBe(false);
  });

  it('closes with Escape and puts the choice back', async () => {
    await render(<Combobox label="City" options={CITIES} defaultValue="Lisbon" />);
    await fireEvent.changeText(field(), 'mi');
    expect(field().props['aria-expanded']).toBe(true);
    await press('Escape');
    expect(field().props['aria-expanded']).toBe(false);
    expect(field().props.value).toBe('Lisbon');
  });
});
