import type { HostInstance } from 'react-native';

import { renderHook } from '@testing-library/react-native';

import { useSaidDisabled } from './useSaidDisabled';

describe('useSaidDisabled', () => {
  it('writes it on the element while it lasts, and hands the element on', async () => {
    const setAttribute = jest.fn();
    const removeAttribute = jest.fn();
    const node = { setAttribute, removeAttribute } as unknown as HostInstance;
    const ref = { current: null as HostInstance | null };
    const { result, rerender } = await renderHook(
      ({ said, disabled = false }: { said: boolean; disabled?: boolean }) => useSaidDisabled(said, disabled, ref),
      {
        initialProps: { said: false } as { said: boolean; disabled?: boolean },
      }
    );
    result.current(node);
    expect(ref.current).toBe(node);
    await rerender({ said: true });
    expect(setAttribute).toHaveBeenCalledWith('aria-disabled', 'true');
    expect(removeAttribute).not.toHaveBeenCalled();
    await rerender({ said: false });
    expect(removeAttribute).toHaveBeenCalledWith('aria-disabled');
  });

  it("leaves the pressable's own word alone once it's really disabled", async () => {
    const removeAttribute = jest.fn();
    const { result, rerender } = await renderHook(
      ({ said, disabled }: { said: boolean; disabled: boolean }) => useSaidDisabled(said, disabled, undefined),
      { initialProps: { said: true, disabled: true } }
    );
    result.current({ setAttribute: jest.fn(), removeAttribute } as unknown as HostInstance);
    await rerender({ said: true, disabled: false });
    await rerender({ said: false, disabled: true });
    expect(removeAttribute).not.toHaveBeenCalled();
  });
});
