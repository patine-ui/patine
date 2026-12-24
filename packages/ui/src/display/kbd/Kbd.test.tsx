import { render, screen } from '@testing-library/react-native';

import { PatineProvider } from '@/core/theme/ThemeProvider';
import { Kbd } from './Kbd';

describe('Kbd', () => {
  it('draws each key and reads symbols as words', async () => {
    await render(<Kbd keys={['⌘', 'K']} />);
    expect(screen.getByLabelText('Command K')).toBeTruthy();
    expect(screen.getByText('⌘')).toBeTruthy();
    expect(screen.getByText('K')).toBeTruthy();
  });

  it('says the keys in the app’s language', async () => {
    await render(
      <PatineProvider labels={{ keys: { up: 'سهم لأعلى' } }}>
        <Kbd keys={['↑', '↵']} />
      </PatineProvider>
    );
    expect(screen.getByLabelText('سهم لأعلى Enter')).toBeTruthy();
  });

  it('takes one key as children', async () => {
    await render(<Kbd>Esc</Kbd>);
    expect(screen.getByLabelText('Esc')).toBeTruthy();
  });

  it('is set in the theme’s mono font when it has one', async () => {
    await render(
      <PatineProvider theme={{ typography: { fonts: { body: { regular: 'Inter' }, mono: { regular: 'JetBrainsMono' } } } }}>
        <Kbd>Esc</Kbd>
      </PatineProvider>
    );
    expect(screen.getByText('Esc')).toHaveStyle({ fontFamily: 'JetBrainsMono' });
  });
});
