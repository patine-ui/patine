import { type ComponentType, createRef } from 'react';
import { AccessibilityInfo, type HostInstance, Text, View } from 'react-native';

import { act, render } from '@testing-library/react-native';

import type { ReturnFocusProps } from '@/core/core.types';
import { AlertDialog } from '@/overlays/dialog/AlertDialog';
import { Dialog } from '@/overlays/dialog/Dialog';
import { Drawer } from '@/overlays/modal/Drawer';
import { Modal } from '@/overlays/modal/Modal';
import { Popover, PopoverContent } from '@/overlays/popover/Popover';
import { BottomSheet } from '@/overlays/sheet/BottomSheet';

interface OverlayProps extends ReturnFocusProps {
  open: boolean;
}

const OVERLAYS: [string, ComponentType<OverlayProps>][] = [
  ['Modal', (props) => <Modal title="Edit" {...props} />],
  ['Drawer', (props) => <Drawer title="Edit" {...props} />],
  ['Dialog', (props) => <Dialog title="Edit" {...props} />],
  ['AlertDialog', (props) => <AlertDialog title="Edit" {...props} />],
  [
    'BottomSheet',
    (props) => (
      <BottomSheet title="Edit" {...props}>
        <Text>Body</Text>
      </BottomSheet>
    ),
  ],
  [
    'Popover',
    (props) => (
      <Popover {...props}>
        <PopoverContent>
          <Text>Body</Text>
        </PopoverContent>
      </Popover>
    ),
  ],
  [
    'Popover as a sheet',
    (props) => (
      <Popover {...props}>
        <PopoverContent presentation="sheet">
          <Text>Body</Text>
        </PopoverContent>
      </Popover>
    ),
  ],
];

describe('returnFocusRef', () => {
  const send = jest.spyOn(AccessibilityInfo, 'sendAccessibilityEvent').mockImplementation(() => {});
  beforeEach(() => {
    jest.useFakeTimers();
    send.mockClear();
  });
  afterEach(() => jest.useRealTimers());

  it.each(OVERLAYS)('%s gives focus to it once it has closed', async (_, Overlay) => {
    const button = createRef<HostInstance>();
    const page = (open: boolean) => (
      <>
        <View ref={button} />
        <Overlay open={open} returnFocusRef={button} />
      </>
    );
    const finish = () => act(async () => jest.runAllTimers());
    const { rerender } = await render(page(true));
    await finish();
    expect(send).not.toHaveBeenCalledWith(button.current, 'focus');
    await rerender(page(false));
    await finish();
    // The stand-in for the UI thread notices where a spring is only when it draws.
    await rerender(page(false));
    await finish();
    expect(send).toHaveBeenCalledWith(button.current, 'focus');
  });
});
