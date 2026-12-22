import { render, screen } from '@testing-library/react-native';

import { Spinner } from './Spinner';

describe('Spinner', () => {
  it('is named Loading by default', async () => {
    await render(<Spinner />);
    expect(screen.getByRole('progressbar', { name: 'Loading' })).toBeBusy();
  });

  it('is not busy once stopped', async () => {
    await render(<Spinner animating={false} />);
    expect(screen.getByRole('progressbar', { name: 'Loading' })).not.toBeBusy();
  });
});
