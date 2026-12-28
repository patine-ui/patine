import { renderHook } from '@testing-library/react-native';

import { SIGNATURE_SPRINGS } from '@/core/animation/animation.constants';
import { useSidePanel } from './useSidePanel';

const draw = (open: boolean, from: -1 | 1 = -1) =>
  renderHook(
    (props: { open: boolean }) =>
      useSidePanel({ width: 320, from, spring: SIGNATURE_SPRINGS.snap, dim: 0.5, draggable: true, onClose: () => {}, ...props }),
    {
      initialProps: { open },
    }
  );

describe('useSidePanel', () => {
  it('is not mounted until it first opens, and stays after', async () => {
    const { result, rerender } = await draw(false);
    expect(result.current.mounted).toBe(false);
    await rerender({ open: true });
    expect(result.current.mounted).toBe(true);
    await rerender({ open: false });
    expect(result.current.mounted).toBe(true);
  });

  it('waits out of sight past its own side', async () => {
    expect((await draw(false)).result.current.panel).toEqual({ opacity: 0, transform: [{ translateX: -320 }] });
    expect((await draw(false, 1)).result.current.panel).toEqual({ opacity: 0, transform: [{ translateX: 320 }] });
  });

  it('says when it has come in, and not when it goes', async () => {
    const onShown = jest.fn();
    const { rerender } = await renderHook(
      (props: { open: boolean }) =>
        useSidePanel({ width: 320, from: 1, spring: SIGNATURE_SPRINGS.snap, draggable: true, onClose: () => {}, onShown, ...props }),
      {
        initialProps: { open: true },
      }
    );
    expect(onShown).toHaveBeenCalledTimes(1);
    await rerender({ open: false });
    expect(onShown).toHaveBeenCalledTimes(1);
  });

  it('stands in place over a dimmed screen while open', async () => {
    const { result } = await draw(true);
    expect(result.current.panel).toEqual({ opacity: 1, transform: [{ translateX: -0 }] });
    expect(result.current.scrim).toEqual({ opacity: 0.5 });
  });
});
