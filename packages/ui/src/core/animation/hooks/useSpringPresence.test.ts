import { act, renderHook } from '@testing-library/react-native';

import { SIGNATURE_SPRINGS } from '@/core/animation/animation.constants';
import { useSpringPresence } from './useSpringPresence';

describe('useSpringPresence', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  const settle = () =>
    act(async () => {
      jest.runAllTimers();
    });

  it('mounts to show, and unmounts only once it has left', async () => {
    const onShown = jest.fn();
    const onHidden = jest.fn();
    const { result, rerender } = await renderHook(
      ({ visible }: { visible: boolean }) => useSpringPresence({ visible, spring: SIGNATURE_SPRINGS.heavy, onShown, onHidden }),
      { initialProps: { visible: false } }
    );
    expect(result.current.mounted).toBe(false);
    await rerender({ visible: true });
    await settle();
    expect(result.current.progress.get()).toBe(1);
    expect(onShown).toHaveBeenCalledTimes(1);
    await rerender({ visible: false });
    expect(result.current.mounted).toBe(true);
    await settle();
    expect(result.current.mounted).toBe(false);
    expect(onHidden).toHaveBeenCalledTimes(1);
  });

  it('stays when it’s asked back on its way out', async () => {
    const onHidden = jest.fn();
    const { result, rerender } = await renderHook(
      ({ visible }: { visible: boolean }) => useSpringPresence({ visible, spring: SIGNATURE_SPRINGS.heavy, onHidden }),
      { initialProps: { visible: true } }
    );
    await settle();
    await rerender({ visible: false });
    await rerender({ visible: true });
    await settle();
    expect(result.current.mounted).toBe(true);
    expect(result.current.progress.get()).toBe(1);
    expect(onHidden).not.toHaveBeenCalled();
  });
});
