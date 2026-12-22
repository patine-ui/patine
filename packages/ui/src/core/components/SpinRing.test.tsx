import { render, screen } from '@testing-library/react-native';

import { SpinRing } from './SpinRing';

let mockReduced = false;
jest.mock('@/core/animation/hooks/useReducedMotion', () => ({ useReducedMotion: () => mockReduced }));

const drawn = () => screen.toJSON() as unknown as { children: unknown[] | null };

describe('SpinRing', () => {
  beforeEach(() => {
    mockReduced = false;
  });

  it('is a ring that turns', async () => {
    await render(<SpinRing color="red" />);
    expect(drawn()).toHaveStyle({ width: 20, borderTopColor: 'transparent' });
  });

  it('is three still dots when reducing motion', async () => {
    mockReduced = true;
    await render(<SpinRing color="red" />);
    expect(drawn().children).toHaveLength(3);
  });

  it('keeps its room but is not seen once stopped', async () => {
    await render(<SpinRing color="red" active={false} />);
    expect(drawn()).toHaveStyle({ width: 20, opacity: 0 });
  });
});
