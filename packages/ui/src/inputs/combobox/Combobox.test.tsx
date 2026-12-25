import { fireEvent, render, screen } from '@testing-library/react-native';

import { Combobox } from './Combobox';

const CITIES = ['Lisbon', 'London', 'Milan', 'Tokyo'].map((label) => ({
  label,
  value: label,
  disabled: label === 'London',
}));

const field = () => screen.getByLabelText('City');
const rows = () => screen.queryAllByRole('button').map((row) => row.props['aria-label'] ?? row.props.accessibilityLabel);
const open = () => fireEvent(field(), 'focus');

describe('Combobox', () => {
  it('selects the chosen text on focus, so typing replaces it', async () => {
    await render(<Combobox label="City" options={CITIES} defaultValue="Lisbon" />);
    expect(field().props.selectTextOnFocus).toBe(true);
  });

  it('opens on focus, filters as you type, and keeps what you pick', async () => {
    const onValueChange = jest.fn();
    const onInputChange = jest.fn();
    await render(<Combobox label="City" options={CITIES} onValueChange={onValueChange} onInputChange={onInputChange} />);
    expect(rows()).toEqual([]);
    await open();
    expect(rows()).toHaveLength(4);
    await fireEvent.changeText(field(), 'mil');
    expect(onInputChange).toHaveBeenCalledWith('mil');
    expect(rows()).toEqual(['Milan']);
    expect(onValueChange).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByRole('button', { name: 'Milan' }));
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenCalledWith('Milan', CITIES[2]);
    expect(field().props.value).toBe('Milan');
  });

  it('opens at a press and not as a finger lands, which may be a scroll', async () => {
    await render(<Combobox label="City" options={CITIES} />);
    await fireEvent(field(), 'pressIn');
    expect(rows()).toEqual([]);
    await fireEvent.press(field());
    expect(rows()).toHaveLength(4);
  });

  it('takes the first enabled match with Enter', async () => {
    const onValueChange = jest.fn();
    const onSubmitEditing = jest.fn();
    await render(<Combobox label="City" options={CITIES} onValueChange={onValueChange} onSubmitEditing={onSubmitEditing} />);
    await open();
    await fireEvent.changeText(field(), 'lon');
    await fireEvent(field(), 'submitEditing', { nativeEvent: {} });
    expect(onValueChange).not.toHaveBeenCalled();
    expect(onSubmitEditing).toHaveBeenCalledTimes(1);
    await fireEvent.changeText(field(), 'lis');
    await fireEvent(field(), 'submitEditing', { nativeEvent: {} });
    expect(onValueChange).toHaveBeenCalledWith('Lisbon', CITIES[0]);
    expect(onSubmitEditing).toHaveBeenCalledTimes(1);
  });

  it('puts the choice back when text is left unpicked, and clears it when emptied', async () => {
    const onValueChange = jest.fn();
    await render(<Combobox label="City" options={CITIES} defaultValue="Tokyo" onValueChange={onValueChange} />);
    await open();
    expect(rows()).toHaveLength(4);
    await fireEvent.changeText(field(), 'Tok');
    await fireEvent(field(), 'blur');
    expect(field().props.value).toBe('Tokyo');
    expect(onValueChange).not.toHaveBeenCalled();
    await fireEvent.changeText(field(), '');
    expect(onValueChange).toHaveBeenCalledWith(null, null);
  });

  it('follows a controlled value silently, and keeps its label when the options leave it out', async () => {
    const onValueChange = jest.fn();
    const box = (value: string | null, options = CITIES) => (
      <Combobox label="City" options={options} value={value} onValueChange={onValueChange} />
    );
    await render(box('Lisbon'));
    await screen.rerender(box('Milan'));
    expect(field().props.value).toBe('Milan');
    await screen.rerender(box('Milan', CITIES.slice(0, 1)));
    expect(field().props.value).toBe('Milan');
    await screen.rerender(box(null));
    expect(field().props.value).toBe('');
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('says when nothing matches', async () => {
    await render(<Combobox label="City" options={CITIES} emptyText="No such city" />);
    await open();
    await fireEvent.changeText(field(), 'zz');
    expect(screen.getByText('No such city')).toBeTruthy();
  });

  it('stays closed while disabled', async () => {
    await render(<Combobox label="City" options={CITIES} disabled />);
    await open();
    expect(rows()).toEqual([]);
    expect(field()).toBeDisabled();
  });
});
