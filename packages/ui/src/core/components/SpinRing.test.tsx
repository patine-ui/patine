import { render, screen } from '@testing-library/react-native';

import { View } from '@/core/primitives/View';
import { SpinRing } from './SpinRing';

let mockReduced = false;
jest.mock('@/core/animation/hooks/useReducedMotion', () => ({ useReducedMotion: () => mockReduced }));

const drawn = () => screen.toJSON() as unknown as { children: unknown[] | null };

describe('SpinRing', () => {
  beforeEach(() => {
    mockReduced = false;
  });

  it('is a stroke of ink in its box', async () => {
    await render(<SpinRing size={16} color="red" />);
    expect(drawn()).toHaveStyle({ width: 16, height: 16 });
    // Its two halves: a stroke this thin has no round ends to draw.
    expect(drawn().children).toHaveLength(2);
  });

  it('has round ends once it is thick enough to show them', async () => {
    await render(<SpinRing size={64} color="red" />);
    expect(drawn().children).toHaveLength(4);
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

  it('leaves its empty orbit behind when asked to', async () => {
    await render(
      <View>
        <SpinRing color="red" active={false} shown />
      </View>
    );
    expect(drawn().children?.[0]).toHaveStyle({ width: 20, borderColor: 'red', opacity: 0.28 });
  });
});
