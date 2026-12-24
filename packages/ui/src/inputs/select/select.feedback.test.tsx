import { fireEvent, render, screen } from '@testing-library/react-native';

import { Select } from './Select';
import { SelectList } from './SelectList';
import { rowFeedback } from './select.utils';

const mockFeedback = jest.fn();
jest.mock('@/core/feedback/feedback', () => ({
  ...jest.requireActual('@/core/feedback/feedback'),
  giveFeedback: (event: string) => mockFeedback(event),
}));
jest.mock('@/core/core.constants', () => ({
  ...jest.requireActual('@/core/core.constants'),
  IS_WEB: true,
}));

const OPTIONS = ['Red', 'Blue'].map((label) => ({
  label,
  value: label,
}));

describe('what a select answers with', () => {
  it('turns off only a row of a multiple select', () => {
    expect(rowFeedback(false, false)).toBe('select');
    expect(rowFeedback(true, true)).toBe('off');
    expect(rowFeedback(true, false)).toBe('press');
  });

  it('sounds a row picked with Enter', async () => {
    await render(<SelectList options={OPTIONS} searchable />);
    await fireEvent.changeText(screen.getByRole('combobox'), 'blue');
    await fireEvent(screen.getByRole('combobox'), 'keyPress', {
      nativeEvent: { key: 'Enter' },
      preventDefault: jest.fn(),
      stopPropagation: jest.fn(),
    });
    expect(mockFeedback).toHaveBeenCalledTimes(1);
    expect(mockFeedback).toHaveBeenCalledWith('select');
  });

  it('says what the field opens', async () => {
    await render(<Select label="Colour" options={OPTIONS} presentation="dropdown" />);
    expect(screen.getByLabelText('Colour').props['aria-haspopup']).toBe('listbox');
  });
});
