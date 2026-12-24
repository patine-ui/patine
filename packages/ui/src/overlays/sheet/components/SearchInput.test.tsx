import { StyleSheet } from 'react-native';

import { fireEvent, render, screen } from '@testing-library/react-native';

import { lightTheme } from '@/core/theme/theme.constants';
import { SearchInput } from './SearchInput';

const box = () => <SearchInput value="" onChangeText={jest.fn()} placeholder="Search" theme={lightTheme} />;

type Layer = ReturnType<typeof screen.getByLabelText>;

/** How strongly the halo, the hover edge and the focus edge are drawn. */
const edges = () => {
  const layers = screen.getByLabelText('Search').parent?.children[1] as Layer;
  return layers.children.map((layer) => StyleSheet.flatten((layer as Layer).props.style).opacity);
};

describe('SearchInput', () => {
  it.each([
    ['pointerEnter', 'pointerLeave', 1],
    ['focus', 'blur', 2],
  ])('answers %s on the edge a TextField has, and lets go on %s', async (on, off, layer) => {
    const { rerender } = await render(box());
    const send = async (event: string) => {
      await fireEvent(screen.getByLabelText('Search'), event);
      await rerender(box());
      await rerender(box());
    };
    expect(edges()).toEqual([0, 0, 0]);
    await send(on);
    expect(edges()[layer]).toBe(1);
    await send(off);
    expect(edges()).toEqual([0, 0, 0]);
  });
});
