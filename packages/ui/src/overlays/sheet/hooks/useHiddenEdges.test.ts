import { act, renderHook } from '@testing-library/react-native';

import { useHiddenEdges } from './useHiddenEdges';

const setup = async (box: number, content: number) => {
  const { result } = await renderHook(useHiddenEdges);
  const props = () => result.current.scrollProps;
  const scroll = (y: number) => act(() => props().onScroll({ nativeEvent: { contentOffset: { y } } } as never));
  await act(() => props().onLayout({ nativeEvent: { layout: { height: box } } } as never));
  // The box alone says nothing yet.
  expect(result.current).toMatchObject({ above: false, below: false });
  await act(() => props().onContentSizeChange(300, content));
  return {
    result,
    scroll,
  };
};

describe('useHiddenEdges', () => {
  it('marks nothing while the content fits', async () => {
    const { result } = await setup(400, 400);
    expect(result.current).toMatchObject({ above: false, below: false });
  });

  it('follows the scroll from one end to the other', async () => {
    const { result, scroll } = await setup(300, 500);
    expect(result.current).toMatchObject({ above: false, below: true });
    await scroll(80);
    expect(result.current).toMatchObject({ above: true, below: true });
    await scroll(200);
    expect(result.current).toMatchObject({ above: true, below: false });
  });
});
