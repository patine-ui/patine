import { act, render, screen } from '@testing-library/react-native';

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

  it('says it is loading at once, and shows only after its delay', async () => {
    jest.useFakeTimers();
    await render(<Spinner delay={300} />);
    const spinner = screen.getByRole('progressbar', { name: 'Loading' });
    expect(spinner).toBeBusy();
    expect(spinner.children[0]).toHaveStyle({ opacity: 0 });
    await act(async () => jest.advanceTimersByTime(300));
    await screen.rerender(<Spinner delay={300} />);
    expect(spinner.children[0]).toHaveStyle({ opacity: 1 });
    jest.useRealTimers();
  });
});
