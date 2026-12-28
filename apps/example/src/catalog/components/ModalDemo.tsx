import { useRef } from 'react';
import type { HostInstance } from 'react-native';

import { Button, DropdownMenu, Modal, type ModalProps, Stack } from 'patine-ui';

interface DemoProps extends Omit<ModalProps, 'returnFocusRef'> {
  /** Adds a menu that opens the modal too, and gives the focus to the menu's button when it closes */
  returnFocusRef?: 'menuButton';
}

/** The Modal playground, and the case `returnFocusRef` is for: the menu's item is gone by the time the modal closes. */
export const ModalDemo = ({ returnFocusRef, ...props }: DemoProps) => {
  const menuButton = useRef<HostInstance>(null);
  const inMenu = returnFocusRef === 'menuButton';
  return (
    <Stack align="center">
      {inMenu ? (
        <DropdownMenu actions={[{ label: 'Edit profile', onPress: () => props.onOpenChange?.(true) }]}>
          <Button ref={menuButton} variant="outline">
            Open from a menu
          </Button>
        </DropdownMenu>
      ) : null}
      <Modal {...props} returnFocusRef={inMenu ? menuButton : undefined} />
    </Stack>
  );
};
