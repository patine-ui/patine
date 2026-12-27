import { useEffect, useReducer } from 'react';
import { type ModalProps, Modal as RNModal, type ViewProps } from 'react-native';

import { useModalFocus } from '@/core/a11y/hooks/useModalFocus';
import { IS_WEB } from '@/core/core.constants';
import { useDirection } from '@/core/theme/ThemeProvider';
import { styles } from '@/core/theme/theme.styles';
import { View } from './View';

/**
 * React Native's Modal, in the provider's direction on the web too: it draws in a portal on <body>, outside the provider's
 * `dir`, so without this an app that sets `dir` only on PatineProvider would lay its overlays out left to right.
 */
export const Modal = ({ children, onShow, ...rest }: ModalProps) => {
  const focus = useModalFocus();
  const dir = useDirection();
  // React Native Web's portal adds its <div> to <body> while rendering and takes it away in an effect's cleanup, with
  // nothing to add it back. React's StrictMode runs that cleanup once on mount, in development, so the content would
  // draw into a <div> outside the page: nothing shows, and nothing inside gets an onLayout, until something re-renders
  // the modal (a second press). One render after mounting makes the portal build its <div> again.
  const [, rerender] = useReducer((n: number) => n + 1, 0);
  useEffect(() => {
    if (IS_WEB) rerender();
  }, []);
  const onWebShow: ModalProps['onShow'] = (e) => {
    onShow?.(e);
    focus.onShown();
  };
  return (
    <RNModal {...rest} onShow={IS_WEB ? onWebShow : onShow}>
      {IS_WEB ? (
        // `dir` is a React Native Web prop, missing from React Native's types.
        <View {...({ dir } as ViewProps)} {...focus.contentProps} style={styles.contents}>
          {children}
        </View>
      ) : (
        children
      )}
    </RNModal>
  );
};
