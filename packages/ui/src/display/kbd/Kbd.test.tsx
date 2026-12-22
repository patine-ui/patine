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
      <PatineProvider labels={{ keys: { up: 'חץ למעלה' } }}>
        <Kbd keys={['↑', '↵']} />
      </PatineProvider>
    );
    expect(screen.getByLabelText('חץ למעלה Enter')).toBeTruthy();
  });

  it('takes one key as children', async () => {
    await render(<Kbd>Esc</Kbd>);
    expect(screen.getByLabelText('Esc')).toBeTruthy();
  });
});
