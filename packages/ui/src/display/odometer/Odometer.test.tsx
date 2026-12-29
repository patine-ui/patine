import { StyleSheet } from 'react-native';

import { render, screen } from '@testing-library/react-native';

import { PatineProvider } from '@/core/theme/ThemeProvider';
import { Odometer } from './Odometer';
import { DIGITS } from './odometer.constants';

const money = (value: number) => `$${value.toFixed(2)}`;
const columns = () => screen.getAllByText(DIGITS, { includeHiddenElements: true });

describe('Odometer', () => {
  it('is one label with the whole number, and hides its digits', async () => {
    await render(<Odometer value={148.5} format={money} />);
    expect(screen.getByLabelText('$148.50')).toBeTruthy();
    expect(screen.queryByText('$')).toBeNull();
    expect(screen.queryByText(DIGITS)).toBeNull();
    expect(columns()).toHaveLength(5);
  });

  it('follows the value, with a column for each digit', async () => {
    await render(<Odometer value={9} />);
    expect(columns()).toHaveLength(1);
    await screen.rerender(<Odometer value={10} />);
    expect(screen.getByLabelText('10')).toBeTruthy();
    expect(columns()).toHaveLength(2);
  });

  it('sizes its own text: a phone would grow the letters by one measure and the rolling by another', async () => {
    await render(<Odometer value={60} />);
    expect(columns()[0]?.props.allowFontScaling).toBe(false);
  });

  it('takes a label of its own', async () => {
    await render(<Odometer value={3} aria-label="3 items" />);
    expect(screen.getByLabelText('3 items')).toBeTruthy();
  });

  it('stays left to right in a right-to-left app', async () => {
    await render(
      <PatineProvider dir="rtl">
        <Odometer value={42} testID="total" />
      </PatineProvider>
    );
    expect(StyleSheet.flatten(screen.getByTestId('total').props.style).direction).toBe('ltr');
  });
});
