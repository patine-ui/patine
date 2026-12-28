import { Keyboard, StyleSheet, Text, TextInput } from 'react-native';

import { fireEvent, render, screen } from '@testing-library/react-native';

import { TextField } from '@/inputs/textfield/TextField';
import { BottomSheet } from './BottomSheet';
import { DEFAULT_BOTTOM_INSET } from './sheet.constants';

const sheet = (props: object = {}, error?: string) => (
  <BottomSheet open aria-label="Sheet" bottomInset={42} footer={<Text>Send</Text>} {...props}>
    <TextField label="Details" value="" onValueChange={jest.fn()} error={error} />
  </BottomSheet>
);

/** How many scrollers stand around a text. */
const scrollersOf = (text: string) => {
  let count = 0;
  for (let node = screen.getByText(text).parent; node; node = node.parent) count += Number(String(node.type) === 'RCTScrollView');
  return count;
};

/** The first view around the sheet that is laid out in the room the keyboard leaves. */
const layOut = async (height: number) => {
  const layout = { nativeEvent: { layout: { x: 0, y: 0, width: 390, height } } };
  await fireEvent(screen.getByLabelText('Sheet').parent?.parent as never, 'layout', layout);
};

describe('a sheet too short for its content', () => {
  it('scrolls the content above the footer, which stays', async () => {
    await render(sheet());
    expect(scrollersOf('Details')).toBe(1);
    expect(scrollersOf('Send')).toBe(0);
  });

  it('leaves content that scrolls itself alone: with a height, or when told', async () => {
    const { rerender } = await render(sheet({ height: 0.8 }));
    expect(scrollersOf('Details')).toBe(0);
    await rerender(sheet({ scrollable: false }));
    expect(scrollersOf('Details')).toBe(0);
    await rerender(sheet({ height: 0.8, scrollable: true }));
    expect(scrollersOf('Details')).toBe(1);
  });

  it('keeps the room a caller asks for over the content', async () => {
    await render(sheet({ styles: { content: { padding: 20 } } }));
    let room = 0;
    for (let node = screen.getByText('Details').parent; node; node = node.parent) {
      const { padding, paddingTop = padding } = StyleSheet.flatten(node.props.style) ?? {};
      room = Math.max(room, Number(paddingTop ?? 0));
    }
    expect(room).toBe(20);
  });

  it('keeps no room for the home indicator above the keyboard', async () => {
    await render(sheet());
    const foot = () => StyleSheet.flatten(screen.getByLabelText('Sheet').props.style).paddingBottom;
    expect(foot()).toBe(42);
    await layOut(400);
    expect(foot()).toBe(DEFAULT_BOTTOM_INSET);
  });

  it('scrolls to a new error of the focused field with the keyboard already up', async () => {
    jest.spyOn(Keyboard, 'addListener').mockReturnValue({ remove: jest.fn() } as never);
    const scrollTo = jest.fn();
    const box = (top: number, bottom: number) => () => ({
      top,
      bottom,
    });
    jest.spyOn(TextInput.State, 'currentlyFocusedInput').mockReturnValue({
      getBoundingClientRect: box(200, 290),
      parentElement: { scrollTop: 0, scrollTo, getBoundingClientRect: box(100, 300) },
    } as never);
    const { rerender } = await render(sheet());
    expect(scrollTo).not.toHaveBeenCalled();
    await rerender(sheet({}, 'Say a little more'));
    await new Promise(requestAnimationFrame);
    expect(scrollTo).toHaveBeenCalledTimes(1);
    jest.restoreAllMocks();
  });
});
