import { render, screen } from '@testing-library/react-native';

import { Input } from './Input';

jest.mock('@/core/core.constants', () => ({
  ...jest.requireActual('@/core/core.constants'),
  IS_WEB: true,
}));

describe('Input on the web', () => {
  it('keeps focus on Enter, unless the app asks for it to leave', async () => {
    await render(<Input aria-label="Name" />);
    expect(screen.getByLabelText('Name').props).toMatchObject({
      submitBehavior: 'submit',
      blurOnSubmit: false,
    });
    await screen.rerender(<Input aria-label="Name" submitBehavior="blurAndSubmit" />);
    expect(screen.getByLabelText('Name').props.submitBehavior).toBe('blurAndSubmit');
    expect(screen.getByLabelText('Name').props.blurOnSubmit).not.toBe(false);
  });

  it('leaves Enter to a multiline field: it is a new line', async () => {
    await render(<Input aria-label="Note" multiline />);
    expect(screen.getByLabelText('Note').props.submitBehavior).not.toBe('submit');
  });
});
