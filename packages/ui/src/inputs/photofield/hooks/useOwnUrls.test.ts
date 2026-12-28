import { renderHook } from '@testing-library/react-native';

import { useOwnUrls } from './useOwnUrls';

describe('useOwnUrls', () => {
  it('releases what is no longer used, and keeps what the app was handed', async () => {
    const release = jest.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    const { result, rerender, unmount } = await renderHook(
      ({ inUse, handed }: { inUse: string[]; handed: string[] }) => useOwnUrls(inUse, handed),
      { initialProps: { inUse: ['blob:a', 'blob:b'], handed: ['blob:b'] } }
    );
    result.current('blob:a');
    result.current('blob:b');
    await rerender({ inUse: ['blob:b'], handed: ['blob:b'] });
    expect(release.mock.calls).toEqual([['blob:a']]);
    result.current('blob:c');
    await rerender({ inUse: ['blob:b', 'blob:c'], handed: ['blob:b'] });
    await unmount();
    expect(release.mock.calls).toEqual([['blob:a'], ['blob:c']]);
    release.mockRestore();
  });
});
