import { fireEvent, render, screen } from '@testing-library/react-native';

import { CountryPicker } from './CountryPicker';

describe('CountryPicker', () => {
  it('shows the selected country with its flag, hidden from screen readers', async () => {
    await render(<CountryPicker label="Country" value="PT" locale="en" />);
    expect(screen.getByText('Portugal')).toBeTruthy();
    expect(screen.queryByText('🇵🇹')).toBeNull();
    expect(screen.getByText('🇵🇹', { includeHiddenElements: true })).toBeTruthy();
  });

  it('searches and selects a country by its code', async () => {
    const onValueChange = jest.fn();
    await render(<CountryPicker label="Country" locale="en" onValueChange={onValueChange} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Country' }));
    await fireEvent.changeText(screen.getByLabelText('Search countries'), '+351');
    await fireEvent.press(screen.getByLabelText('Portugal'));
    expect(onValueChange).toHaveBeenCalledWith('PT', expect.objectContaining({ value: 'PT', label: 'Portugal' }));
  });

  it('lists preferred countries first under their header', async () => {
    await render(<CountryPicker label="Country" locale="en" preferred={['US']} preferredLabel="Popular" />);
    await fireEvent.press(screen.getByRole('button', { name: 'Country' }));
    expect(screen.getByText('Popular')).toBeTruthy();
    expect(screen.getByText('All countries')).toBeTruthy();
  });
});
