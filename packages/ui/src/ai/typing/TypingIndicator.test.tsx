import { render, screen } from '@testing-library/react-native';

import { lightTheme } from '@/core/theme/theme.constants';
import { TypingIndicator } from './TypingIndicator';

describe('TypingIndicator', () => {
  it('says who is typing, politely, when it appears', async () => {
    await render(<TypingIndicator name="Maya" />);
    expect(screen.getByLabelText('Maya is typing')).toHaveProp('aria-live', 'polite');
  });

  it('takes the shape of an incoming bubble', async () => {
    await render(<TypingIndicator aria-label="Assistant is thinking" />);
    expect(screen.getByLabelText('Assistant is thinking')).toHaveStyle({ backgroundColor: lightTheme.colors.surface });
  });
});
