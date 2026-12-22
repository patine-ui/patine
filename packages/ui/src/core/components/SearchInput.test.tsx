import { StyleSheet } from 'react-native';

import { fireEvent, render, screen } from '@testing-library/react-native';

import { PatineProvider } from '@/core/theme/ThemeProvider';
import { lightTheme } from '@/core/theme/theme.constants';
import { SearchInput } from './SearchInput';

const inputStyle = () => StyleSheet.flatten(screen.getByLabelText('Search').props.style);

describe('SearchInput', () => {
  it('rings focus in primary, on native and on the web', async () => {
    for (const platform of ['ios', 'web'] as const) {
      await render(
        <PatineProvider platform={platform}>
          <SearchInput value="" onChangeText={jest.fn()} placeholder="Search" theme={lightTheme} />
        </PatineProvider>
      );
      expect(inputStyle()).toMatchObject({ height: 44, borderColor: lightTheme.colors.outline });
      await fireEvent(screen.getByLabelText('Search'), 'focus');
      expect(inputStyle().borderColor).toBe(lightTheme.colors.primary);
      await fireEvent(screen.getByLabelText('Search'), 'blur');
      expect(inputStyle().borderColor).toBe(lightTheme.colors.outline);
    }
  });

  it('tints on hover, but not while focused', async () => {
    const boxShadow = () => inputStyle().boxShadow;
    await render(<SearchInput value="" onChangeText={jest.fn()} placeholder="Search" theme={lightTheme} />);
    expect(boxShadow()).toBeUndefined();
    await fireEvent(screen.getByLabelText('Search'), 'pointerEnter');
    expect(boxShadow()).toContain(lightTheme.colors.hover);
    await fireEvent(screen.getByLabelText('Search'), 'focus');
    expect(boxShadow()).not.toContain(lightTheme.colors.hover);
    await fireEvent(screen.getByLabelText('Search'), 'blur');
    await fireEvent(screen.getByLabelText('Search'), 'pointerLeave');
    expect(boxShadow()).toBeUndefined();
  });
});
