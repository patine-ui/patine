import { StyleSheet } from 'react-native';

import { render, screen } from '@testing-library/react-native';

import * as motion from '@/core/animation/hooks/useReducedMotion';
import { PatineProvider } from '@/core/theme/ThemeProvider';
import { Odometer } from './Odometer';
import { DIGITS, UNPADDED_DIGITS } from './odometer.constants';

const money = (value: number) => `$${value.toFixed(2)}`;
const columns = (digits = DIGITS) => screen.getAllByText(digits, { includeHiddenElements: true });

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
    expect(columns()).toHaveLength(1);
    expect(columns(UNPADDED_DIGITS)).toHaveLength(1);
  });

  it('draws no zero in a leading place on its way in or out, and keeps the real ones', async () => {
    await render(<Odometer value={99} />);
    await screen.rerender(<Odometer value={100} />);
    expect(columns(UNPADDED_DIGITS)).toHaveLength(1);
    expect(columns()).toHaveLength(2);
    await screen.rerender(<Odometer value={0} />);
    await screen.rerender(<Odometer value={0.5} />);
    expect(columns()).toHaveLength(2);
  });

  it('has no place on its way in or out with reduce motion', async () => {
    const reduced = jest.spyOn(motion, 'useReducedMotion').mockReturnValue(true);
    await render(<Odometer value={99} />);
    await screen.rerender(<Odometer value={100} />);
    expect(columns()).toHaveLength(3);
    await screen.rerender(<Odometer value={93} />);
    expect(columns()).toHaveLength(2);
    reduced.mockRestore();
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
