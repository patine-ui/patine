import { StyleSheet, Text } from 'react-native';

import { render, screen } from '@testing-library/react-native';

import { lightTheme } from '@/core/theme/theme.constants';
import { HStack, Stack, VStack } from './Stack';

const styleOf = () => StyleSheet.flatten(screen.getByTestId('stack').props.style);

describe('Stack', () => {
  it('is a column with the space it is given, and a row when asked', async () => {
    const { rerender } = await render(
      <Stack testID="stack" gap="md">
        <Text>One</Text>
      </Stack>
    );
    expect(styleOf()).toMatchObject({ gap: lightTheme.spacing.md });
    expect(styleOf().flexDirection ?? 'column').toBe('column');
    await rerender(<HStack testID="stack" />);
    expect(styleOf()).toMatchObject({ flexDirection: 'row', alignItems: 'center' });
    await rerender(<HStack testID="stack" align="flex-end" />);
    expect(styleOf().alignItems).toBe('flex-end');
    await rerender(<VStack testID="stack" />);
    expect(styleOf().flexDirection ?? 'column').toBe('column');
  });
});
