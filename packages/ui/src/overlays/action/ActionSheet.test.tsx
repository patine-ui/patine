import { useState } from 'react';
import { Text } from 'react-native';

import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { ActionSheet } from './ActionSheet';
import type { ActionSheetAction, ActionSheetProps } from './action.types';

const Harness = (props: Partial<ActionSheetProps>) => {
  const [visible, setVisible] = useState(true);
  return <ActionSheet open={visible} onOpenChange={() => setVisible(false)} actions={[]} {...props} />;
};

const finishAnimations = async () => {
  await act(async () => {
    jest.runAllTimers();
  });
};

describe('ActionSheet', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });
  afterEach(() => {
    jest.useRealTimers();
  });

  it.each([
    [{ title: 'Photo', message: 'Kept for 30 days' }, 'Photo'],
    [{ message: 'Kept for 30 days' }, 'Kept for 30 days'],
    [{}, 'Actions'],
  ])('has a name for screen readers (%j)', async (props, name) => {
    await render(<Harness {...props} />);
    let node = screen.getByText('Cancel').parent;
    while (node && node.props.role !== 'dialog') node = node.parent;
    expect(node?.props['aria-label']).toBe(name);
  });

  it('opens itself from its trigger, and runs an action after closing, with no state of yours', async () => {
    const onPress = jest.fn();
    await render(
      <ActionSheet
        trigger={
          <Text role="button" onPress={() => {}}>
            Photo options
          </Text>
        }
        actions={[{ label: 'Share', onPress }]}
      />
    );
    expect(screen.queryByRole('button', { name: 'Share' })).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Photo options' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Share' }));
    await finishAnimations();
    expect(onPress).toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: 'Share' })).toBeNull();
  });

  it('runs an action after the sheet has closed', async () => {
    const onPress = jest.fn();
    await render(<Harness actions={[{ label: 'Share', onPress }]} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Share' }));
    expect(onPress).not.toHaveBeenCalled();
    await finishAnimations();
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('button', { name: 'Share' })).toBeNull();
  });

  it('closes on Cancel without running an action', async () => {
    const onPress = jest.fn();
    await render(<Harness actions={[{ label: 'Share', onPress }]} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Cancel' }));
    await finishAnimations();
    expect(onPress).not.toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: 'Cancel' })).toBeNull();
  });

  it('shows Cancel by default, under its own label or not at all', async () => {
    const { rerender } = await render(<ActionSheet open onOpenChange={jest.fn()} actions={[]} />);
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeTruthy();
    await rerender(<ActionSheet open onOpenChange={jest.fn()} actions={[]} cancelLabel="Dismiss" />);
    expect(screen.getByRole('button', { name: 'Dismiss' })).toBeTruthy();
    await rerender(<ActionSheet open onOpenChange={jest.fn()} actions={[]} showCancel={false} />);
    expect(screen.queryByRole('button', { name: 'Cancel' })).toBeNull();
  });

  it('ignores a disabled action', async () => {
    const onClose = jest.fn();
    const action: ActionSheetAction = { label: 'Edit', disabled: true, onPress: jest.fn() };
    await render(<ActionSheet open onOpenChange={onClose} actions={[action]} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Edit' }));
    expect(onClose).not.toHaveBeenCalled();
  });

  it('shows the title as a header and the message', async () => {
    await render(<ActionSheet open onOpenChange={jest.fn()} actions={[]} title="Delete photo?" message="It goes from all your devices." />);
    expect(screen.getByRole('heading', { name: 'Delete photo?' })).toBeTruthy();
    expect(screen.getByText('It goes from all your devices.')).toBeTruthy();
  });

  it('marks the selected action and reads its description', async () => {
    await render(
      <ActionSheet
        open
        onOpenChange={jest.fn()}
        actions={[
          { label: 'Newest', selected: true },
          { label: 'Price', description: 'Lowest first' },
        ]}
      />
    );
    expect(screen.getByRole('button', { name: 'Newest', selected: true })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Price, Lowest first', selected: false })).toBeTruthy();
  });

  it('still calls sheetProps.onClosed', async () => {
    const onClosed = jest.fn();
    await render(<Harness actions={[{ label: 'Share' }]} sheetProps={{ onClosed }} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Share' }));
    await finishAnimations();
    expect(onClosed).toHaveBeenCalledTimes(1);
  });
});
