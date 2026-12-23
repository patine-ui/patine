import { render, screen } from '@testing-library/react-native';

jest.mock('@/core/core.constants', () => ({
  ...jest.requireActual('@/core/core.constants'),
  IS_WEB: true,
}));

const { Touchable } = require('./Touchable') as typeof import('./Touchable');

const describedBy = () => (screen.getByRole('button').props as { 'aria-describedby'?: string })['aria-describedby'];

describe('a hint on the web', () => {
  it('is unseen text the control points at, after what already describes it', async () => {
    await render(
      <Touchable role="button" aria-label="City" accessibilityHint="Lisbon" {...{ 'aria-describedby': 'help' }} testID="field" />
    );
    const hint = screen.getByText('Lisbon', { includeHiddenElements: true });
    expect(hint.props.id ?? hint.props.nativeID).toBeTruthy();
    expect(describedBy()).toBe(`help ${hint.props.id ?? hint.props.nativeID}`);
  });

  it('adds nothing without one', async () => {
    await render(<Touchable role="button" aria-label="City" />);
    expect(describedBy()).toBeUndefined();
  });
});
