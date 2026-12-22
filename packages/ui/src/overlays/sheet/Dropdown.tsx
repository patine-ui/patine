import { useEffect, useRef } from 'react';
import type { HostInstance } from 'react-native';
import { useWindowDimensions } from 'react-native';

import { useReturnFocus } from '@/core/a11y/hooks/useReturnFocus';
import { ARROW_FOCUS, focusInside } from '@/core/a11y/keyboard.utils';
import { usePresence } from '@/core/animation/hooks/usePresence';
import { Modal } from '@/core/primitives/Modal';
import { AnimatedView, Pressable, View } from '@/core/primitives/View';
import { ThemeScope, useComponentTheme, useDirection, useLabels } from '@/core/theme/ThemeProvider';
import { fromLeft } from '@/core/utils/style.utils';
import { useAnchor } from './hooks/useAnchor';
import { DROPDOWN_MAX_HEIGHT } from './sheet.constants';
import { sheetStyles, styles } from './sheet.styles';
import type { DropdownProps } from './sheet.types';
import { getDropdownFrame, getRectBox, toLocalRect } from './sheet.utils';

/** A popover anchored to a field; a tap outside closes it. It fades out, so a row's ripple can finish as it closes. */
export const Dropdown = ({
  visible,
  anchor,
  onClose,
  children,
  overlay,
  maxHeight = DROPDOWN_MAX_HEIGHT,
  minWidth,
  ready = true,
  onClosed,
  style,
  theme: themeProp,
  design,
  testID,
}: DropdownProps) => {
  const words = useLabels();
  const rtl = useDirection() === 'rtl';
  const { theme, themeOverride } = useComponentTheme(themeProp, design);
  const windowSize = useWindowDimensions();
  const { mounted, progress } = usePresence({ visible, duration: theme.animation.duration, onHidden: onClosed });
  // In an app the modal covers the window. A page that pins modals over a smaller area, like a phone preview, moves it.
  const root = useAnchor();
  useReturnFocus(mounted);
  const list = useRef<HostInstance>(null);
  const open = mounted && visible && ready && !!root.rect;
  // The modal gives focus to the first thing in it, the backdrop; the list is what arrow keys should start from.
  useEffect(() => {
    if (open) focusInside(list.current);
  }, [open]);
  if (!mounted || !anchor) return null;
  const area = root.rect ?? { x: 0, y: 0, ...windowSize };
  const field = toLocalRect(anchor, area);

  // Animated values: the field's overlay fades in, and the list once it's placed.
  const fade = { opacity: progress };
  const shown = { opacity: ready && root.rect ? progress : 0 };
  return (
    <ThemeScope theme={themeOverride}>
      <Modal visible transparent animationType="none" onRequestClose={onClose} testID={testID}>
        {/* One view around the field and the list, so arrow keys go between them */}
        <View ref={root.ref} onLayout={root.measure} style={styles.fill} pointerEvents="box-none" {...ARROW_FOCUS}>
          {/* Escape closes it for a keyboard, so arrows, Home and Tab skip the backdrop */}
          <Pressable style={styles.fill} onPress={onClose} disabled={!visible} tabIndex={-1} role="button" aria-label={words.close} />
          {overlay ? <AnimatedView style={[styles.dropdownOverlay, fade, fromLeft(getRectBox(field), rtl)]}>{overlay}</AnimatedView> : null}
          <AnimatedView
            ref={list}
            pointerEvents={visible ? 'auto' : 'none'}
            style={[
              styles.dropdown,
              shown,
              fromLeft(getDropdownFrame(field, area, maxHeight, minWidth), rtl),
              sheetStyles(theme).dropdown,
              style,
            ]}
          >
            {children}
          </AnimatedView>
        </View>
      </Modal>
    </ThemeScope>
  );
};
