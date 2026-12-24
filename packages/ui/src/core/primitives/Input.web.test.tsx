import { render, screen } from '@testing-library/react-native';

import { Input } from './Input';

jest.mock('@/core/core.constants', () => ({
  ...jest.requireActual('@/core/core.constants'),
  IS_WEB: true,
}));

describe('Input on the web', () => {
  it('keeps focus on Enter, unless the app asks for it to leave', async () => {
    await render(<Input aria-label="Name" />);
    expect(screen.getByLabelText('Name').props.blurOnSubmit).toBe(false);
    await screen.rerender(<Input aria-label="Name" submitBehavior="blurAndSubmit" />);
    expect(screen.getByLabelText('Name').props.blurOnSubmit).not.toBe(false);
  });
});
