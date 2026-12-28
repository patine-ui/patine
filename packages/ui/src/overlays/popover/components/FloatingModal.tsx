import { StyleSheet } from 'react-native';

import { useFeedback } from '@/core/feedback/FeedbackScope';
import { Modal } from '@/core/primitives/Modal';
import { Pressable, View } from '@/core/primitives/View';
import { useLabels, useTheme } from '@/core/theme/ThemeProvider';
import type { FloatingModalProps } from '@/overlays/popover/popover.types';
import { CloseStop } from '@/overlays/sheet/components/CloseStop';
import { useModalRoot } from '@/overlays/sheet/hooks/useAnchor';
import { backdropRole } from '@/overlays/sheet/sheet.utils';

/** A see-through modal over the window: a tap outside, Escape or Android's Back closes it. It measures itself, as `Dropdown` does. */
export const FloatingModal = ({ visible, onClose, onShow, children }: FloatingModalProps) => {
  const { giveFeedback } = useFeedback();
  const words = useLabels();
  const theme = useTheme();
  // In an app the modal covers the window. A page that pins modals over a smaller area, like a phone preview, moves it.
  const root = useModalRoot();
  const dismiss = () => {
    giveFeedback('drop');
    onClose();
  };
  return (
    <Modal visible transparent animationType="none" statusBarTranslucent navigationBarTranslucent onRequestClose={dismiss} onShow={onShow}>
      <View ref={root.ref} onLayout={root.measure} style={StyleSheet.absoluteFill} pointerEvents="box-none">
        {children(root.rect)}
        <Pressable style={StyleSheet.absoluteFill} onPress={dismiss} disabled={!visible} tabIndex={-1} {...backdropRole(words.close)} />
        {/* After the backdrop: the web's focus trap goes round from the last thing here that takes focus */}
        <CloseStop onPress={dismiss} theme={theme} />
      </View>
    </Modal>
  );
};
