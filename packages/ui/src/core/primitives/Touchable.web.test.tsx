import { StyleSheet, Text } from 'react-native';

import { fireEvent, render, screen } from '@testing-library/react-native';

import { FOCUS_RING } from '@/core/a11y/a11y.constants';
import { Touchable } from './Touchable';

jest.mock('@/core/core.styles', () => {
  const actual = jest.requireActual('@/core/core.styles');
  return {
    ...actual,
    cs: {
      ...actual.cs,
      noOutline: {
        outlineStyle: 'solid',
        outlineWidth: 0,
      },
    },
  };
});

const outline = () => StyleSheet.flatten(screen.getByRole('button').props.style).outlineWidth;

describe('Touchable on the web', () => {
  it("shows its own ring to a keyboard, and never the browser's", async () => {
    await render(
      <Touchable role="button">
        <Text>Fares</Text>
      </Touchable>
    );
    const button = screen.getByRole('button');
    expect(outline()).toBe(0);
    // Focus that code gives after a press
    await fireEvent(button, 'pressIn');
    await fireEvent(button, 'focus');
    expect(outline()).toBe(0);
    await fireEvent(button, 'blur');
    jest.spyOn(Date, 'now').mockReturnValue(Date.now() + 10_000);
    await fireEvent(button, 'focus');
    expect(outline()).toBe(FOCUS_RING.width);
  });
});
