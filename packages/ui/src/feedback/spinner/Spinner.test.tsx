import { render, screen } from '@testing-library/react-native';

import { Spinner } from './Spinner';

describe('Spinner', () => {
  it('is named Loading by default', async () => {
    await render(<Spinner />);
    expect(screen.getByLabelText('Loading')).toBeTruthy();
  });
});
