import { StyleSheet } from 'react-native';

import { render, screen } from '@testing-library/react-native';

import { PatineProvider } from '@/core/theme/ThemeProvider';
import { Text } from './Text';

jest.mock('@/core/core.constants', () => ({
  ...jest.requireActual('@/core/core.constants'),
  IS_WEB: true,
}));

const styleOf = (text: string) => StyleSheet.flatten(screen.getByText(text).props.style);

describe('Text on the web', () => {
  it('is a real blockquote and code, unless given a role', async () => {
    await render(
      <>
        <Text variant="quote">Said</Text>
        <Text variant="code">pnpm</Text>
        <Text variant="quote" role="note">
          Noted
        </Text>
      </>
    );
    expect(screen.getByText('Said').props.role).toBe('blockquote');
    expect(screen.getByText('pnpm').props.role).toBe('code');
    expect(screen.getByText('Noted').props.role).toBe('note');
  });

  it('takes the role of a paragraph', async () => {
    await render(<Text role="paragraph">Words</Text>);
    expect(screen.getByText('Words').props.role).toBe('paragraph');
  });

  it("puts a quote's bar on the side the layout starts from, whatever the script", async () => {
    await render(
      <PatineProvider dir="rtl">
        <Text variant="quote">Said</Text>
      </PatineProvider>
    );
    expect(styleOf('Said')).toMatchObject({ borderRightWidth: 3, paddingRight: 16 });
    expect(styleOf('Said')).not.toHaveProperty('borderLeftWidth');
  });

  it('breaks lines in the browser and leaves an outer line to it', async () => {
    await render(
      <Text underline wrap="balance">
        Title <Text strikethrough>old</Text>
      </Text>
    );
    expect(styleOf('old').textDecorationLine).toBe('line-through');
    expect(styleOf('Title old')).toMatchObject({ textWrap: 'balance' });
  });
});
