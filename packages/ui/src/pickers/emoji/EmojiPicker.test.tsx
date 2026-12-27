import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { EmojiPicker } from './EmojiPicker';
import { EmojiPickerSheet } from './EmojiPickerSheet';
import { findEmoji } from './emojis';

const layoutGrid = () =>
  fireEvent(screen.getByTestId('emoji-grid'), 'layout', {
    nativeEvent: { layout: { width: 320, height: 300 } },
  });

/** Whether the category bar comes after the grid in the tree, i.e. at the bottom. */
type Node = ReturnType<typeof screen.getByTestId>;

const inOrder = (node: Node): Node[] => [node, ...node.children.flatMap((child) => (typeof child === 'string' ? [] : inOrder(child)))];

const barIsBelowGrid = () => {
  const nodes = inOrder(screen.getByTestId('emoji'));
  return nodes.indexOf(screen.getByRole('tab', { name: 'Food & Drink' })) > nodes.indexOf(screen.getByTestId('emoji-grid'));
};

describe('EmojiPicker', () => {
  it('renders the grid once measured and selects an emoji', async () => {
    const onSelect = jest.fn();
    const onRecentChange = jest.fn();
    await render(<EmojiPicker testID="emoji" onSelect={onSelect} onRecentChange={onRecentChange} />);
    expect(screen.queryByLabelText('grinning face')).toBeNull();
    await layoutGrid();
    await fireEvent.press(screen.getByLabelText('grinning face'));
    expect(onSelect).toHaveBeenCalledWith('😀', findEmoji('😀'));
    expect(onRecentChange).toHaveBeenCalledWith(['😀']);
  });

  it('leaves out emojis newer than most fonts, unless asked for them', async () => {
    const newest = { categories: ['smileys' as const], onSelect: jest.fn() };
    await render(<EmojiPicker testID="emoji" {...newest} />);
    await layoutGrid();
    expect(screen.queryByLabelText('distorted face')).toBeNull();
    await screen.rerender(<EmojiPicker testID="emoji" {...newest} maxEmojiVersion={17} />);
    expect(screen.getByLabelText('distorted face')).toBeTruthy();
  });

  it('shows recent emojis as their own section', async () => {
    await render(<EmojiPicker testID="emoji" onSelect={jest.fn()} defaultRecent={['🍕']} />);
    await layoutGrid();
    expect(screen.getByText('Recently used')).toBeTruthy();
    expect(screen.getByRole('tab', { name: 'Recently used' })).toBeTruthy();
  });

  it('searches and shows the empty text', async () => {
    await render(<EmojiPicker testID="emoji" onSelect={jest.fn()} emptyText="Nothing" />);
    await layoutGrid();
    await fireEvent.changeText(screen.getByLabelText('Search emoji'), 'pizza');
    expect(screen.getByLabelText('pizza')).toBeTruthy();
    expect(screen.queryByRole('tab')).toBeNull();
    await fireEvent.changeText(screen.getByLabelText('Search emoji'), 'zzzz');
    expect(screen.getByText('Nothing')).toBeTruthy();
  });

  it('records a pick in the current tone as the base emoji, so recents follow the tone', async () => {
    const onRecentChange = jest.fn();
    await render(<EmojiPicker testID="emoji" onSelect={jest.fn()} defaultSkinTone={3} onRecentChange={onRecentChange} />);
    await layoutGrid();
    await fireEvent.changeText(screen.getByLabelText('Search emoji'), 'waving hand');
    await fireEvent.press(screen.getByLabelText('waving hand'));
    expect(onRecentChange).toHaveBeenLastCalledWith(['👋']);
  });

  it('applies the chosen skin tone', async () => {
    const onSelect = jest.fn();
    const onSkinToneChange = jest.fn();
    await render(<EmojiPicker testID="emoji" onSelect={onSelect} onSkinToneChange={onSkinToneChange} />);
    await layoutGrid();
    await fireEvent.press(screen.getByLabelText('Skin tone'));
    await fireEvent.press(screen.getByLabelText('Skin tone 3'));
    expect(onSkinToneChange).toHaveBeenCalledWith(3);
    expect(screen.queryByLabelText('Skin tone 3')).toBeNull();
    await fireEvent.changeText(screen.getByLabelText('Search emoji'), 'waving hand');
    await fireEvent.press(screen.getByLabelText('waving hand'));
    expect(onSelect).toHaveBeenCalledWith('👋🏽', findEmoji('👋'));
  });

  describe('skin tones on long press', () => {
    // The preset's View mock shares these instance methods; measureInWindow never calls back unless told to.
    const { measureInWindow }: { measureInWindow: jest.Mock } = jest.requireActual(
      '@react-native/jest-preset/jest/MockNativeMethods'
    ).default;
    beforeEach(() => measureInWindow.mockImplementation((callback: (...rect: number[]) => void) => callback(0, 100, 320, 40)));
    afterEach(() => measureInWindow.mockReset());

    it('picks one emoji in a tone without changing the skin tone', async () => {
      const onSelect = jest.fn();
      const onSkinToneChange = jest.fn();
      await render(<EmojiPicker testID="emoji" onSelect={onSelect} onSkinToneChange={onSkinToneChange} />);
      await layoutGrid();
      await fireEvent.changeText(screen.getByLabelText('Search emoji'), 'waving hand');
      await fireEvent(screen.getByLabelText('waving hand'), 'longPress');
      await fireEvent.press(screen.getByLabelText('waving hand, skin tone 4'));
      expect(onSelect).toHaveBeenCalledWith('👋🏾', findEmoji('👋'));
      expect(onSkinToneChange).not.toHaveBeenCalled();
      await fireEvent.changeText(screen.getByLabelText('Search emoji'), '');
      // Recents show it in the tone it was picked in, and send that tone again.
      await fireEvent.press(screen.getByText('👋🏾'));
      expect(onSelect).toHaveBeenLastCalledWith('👋🏾', findEmoji('👋'));
      expect(screen.queryByLabelText('waving hand, skin tone 4')).toBeNull();
    });

    it('opens only for emojis that have skin tones, and closes on a tap outside', async () => {
      await render(<EmojiPicker testID="emoji" onSelect={jest.fn()} />);
      await layoutGrid();
      await fireEvent(screen.getByLabelText('grinning face'), 'longPress');
      expect(screen.queryByLabelText('grinning face, skin tone 1')).toBeNull();
      await fireEvent.changeText(screen.getByLabelText('Search emoji'), 'waving hand');
      await fireEvent(screen.getByLabelText('waving hand'), 'longPress');
      await fireEvent.press(screen.getByLabelText('Close'));
      expect(screen.queryByLabelText('waving hand, skin tone 1')).toBeNull();
    });

    it('stays off with showSkinTones={false}', async () => {
      await render(<EmojiPicker testID="emoji" onSelect={jest.fn()} showSkinTones={false} />);
      await layoutGrid();
      await fireEvent.changeText(screen.getByLabelText('Search emoji'), 'waving hand');
      await fireEvent(screen.getByLabelText('waving hand'), 'longPress');
      expect(screen.queryByLabelText('waving hand, skin tone 1')).toBeNull();
    });
  });

  it('marks the pressed category tab as active', async () => {
    await render(<EmojiPicker testID="emoji" onSelect={jest.fn()} />);
    await layoutGrid();
    const food = screen.getByRole('tab', { name: 'Food & Drink' });
    expect(food.props.accessibilityState).toMatchObject({ selected: false });
    await fireEvent.press(food);
    expect(screen.getByRole('tab', { name: 'Food & Drink' }).props.accessibilityState).toMatchObject({ selected: true });
  });
});

describe('EmojiPicker category bar', () => {
  it('sits on top, or at the bottom with categoryBarPosition', async () => {
    const { rerender } = await render(<EmojiPicker testID="emoji" onSelect={jest.fn()} />);
    await layoutGrid();
    expect(barIsBelowGrid()).toBe(false);
    await rerender(<EmojiPicker testID="emoji" onSelect={jest.fn()} categoryBarPosition="bottom" />);
    expect(barIsBelowGrid()).toBe(true);
  });
});

describe('EmojiPickerSheet', () => {
  it('closes after picking by default', async () => {
    const onSelect = jest.fn();
    const onClose = jest.fn();
    await render(<EmojiPickerSheet open onOpenChange={onClose} onSelect={onSelect} testID="emoji" />);
    await layoutGrid();
    await fireEvent.press(screen.getByLabelText('grinning face'));
    expect(onSelect).toHaveBeenCalledWith('😀', findEmoji('😀'));
    expect(onClose).toHaveBeenCalled();
  });

  it('keeps the grid still while closing, and shows the pick under Recently used next time', async () => {
    const sheet = (visible: boolean) => <EmojiPickerSheet open={visible} onOpenChange={jest.fn()} onSelect={jest.fn()} testID="emoji" />;
    const { rerender } = await render(sheet(true));
    await layoutGrid();
    await fireEvent.press(screen.getByLabelText('grinning face'));
    expect(screen.queryByText('Recently used')).toBeNull();

    await rerender(sheet(false));
    await act(() => jest.runAllTimers());
    await rerender(sheet(true));
    await layoutGrid();
    expect(screen.getByText('Recently used')).toBeTruthy();
  });
});
