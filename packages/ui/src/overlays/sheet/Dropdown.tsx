import { ARROW_FOCUS } from '@/core/a11y/keyboard.utils';
import { FeelView } from '@/core/animation/feel';
import { useFeedback } from '@/core/feedback/FeedbackScope';
import { Modal } from '@/core/primitives/Modal';
import { Pressable, View } from '@/core/primitives/View';
import { ThemeScope, useDirection, useLabels, useTheme } from '@/core/theme/ThemeProvider';
import { fromLeft } from '@/core/utils/style.utils';
import { CloseStop } from './components/CloseStop';
import { useDropdown } from './hooks/useDropdown';
import { DROPDOWN_MAX_HEIGHT } from './sheet.constants';
import { sheetStyles, styles } from './sheet.styles';
import type { DropdownProps } from './sheet.types';
import { backdropRole, getRectBox } from './sheet.utils';

/** A popover anchored to a field; a tap outside closes it. It drops out of the field and fades back, so a row's ripple can finish as it closes. */
export const Dropdown = ({
  visible,
  anchor,
  onClose,
  onPressOutside = onClose,
  'aria-label': accessibilityLabel,
  children,
  overlay,
  maxHeight = DROPDOWN_MAX_HEIGHT,
  minWidth,
  ready = true,
  onClosed,
  style,
  theme: themeProp,
  testID,
}: DropdownProps) => {
  const { giveFeedback } = useFeedback();
  const words = useLabels();
  const rtl = useDirection() === 'rtl';
  const theme = useTheme(themeProp);
  const { mounted, root, list, fade, field, frame, above, arrive } = useDropdown({
    visible,
    anchor,
    ready,
    maxHeight,
    minWidth,
    onClosed,
    theme,
  });
  if (!mounted || !field || !frame) return null;

  const dropping = (close: () => void) => () => {
    giveFeedback('drop');
    close();
  };
  const dismiss = dropping(onPressOutside);
  return (
    <ThemeScope theme={themeProp}>
      <Modal
        visible
        transparent
        animationType="none"
        statusBarTranslucent
        navigationBarTranslucent
        onRequestClose={dropping(onClose)}
        testID={testID}
      >
        {/* One view around the field and the list, so arrow keys go between them */}
        <View ref={root.ref} onLayout={root.measure} style={styles.fill} pointerEvents="box-none" {...ARROW_FOCUS}>
          {/* Escape and the stop after the list close it for a keyboard, so arrows, Home and Tab skip the backdrop */}
          <Pressable style={styles.fill} onPress={dismiss} disabled={!visible} tabIndex={-1} {...backdropRole(words.close)} />
          {overlay ? <FeelView style={[styles.dropdownOverlay, fade, fromLeft(getRectBox(field), rtl)]}>{overlay}</FeelView> : null}
          <FeelView
            ref={list}
            role={accessibilityLabel ? 'dialog' : undefined}
            aria-label={accessibilityLabel}
            pointerEvents={visible ? 'auto' : 'none'}
            style={[
              styles.dropdown,
              fromLeft(frame, rtl),
              above ? styles.fromBottom : styles.fromTop,
              sheetStyles(theme).dropdown,
              style,
              // Once it's placed.
              ready && root.rect ? arrive : styles.unplaced,
            ]}
          >
            {children}
          </FeelView>
        </View>
        {/* Outside the arrow keys' view, so End stays in the list */}
        <CloseStop onPress={dismiss} theme={theme} />
      </Modal>
    </ThemeScope>
  );
};
