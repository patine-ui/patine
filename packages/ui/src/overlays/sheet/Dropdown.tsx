import { useEffect, useRef } from 'react';
import type { HostInstance } from 'react-native';
import { useWindowDimensions } from 'react-native';

import { useReturnFocus } from '@/core/a11y/hooks/useReturnFocus';
import { ARROW_FOCUS, focusInside } from '@/core/a11y/keyboard.utils';
import { FeelView } from '@/core/animation/feel';
import { useArriveStyle } from '@/core/animation/hooks/useArriveStyle';
import { useGlowStyle } from '@/core/animation/hooks/useGlowStyle';
import { useSpringPresence } from '@/core/animation/hooks/useSpringPresence';
import { giveFeedback } from '@/core/feedback/feedback';
import { Modal } from '@/core/primitives/Modal';
import { Pressable, View } from '@/core/primitives/View';
import { ThemeScope, useDirection, useLabels, useTheme } from '@/core/theme/ThemeProvider';
import { fromLeft } from '@/core/utils/style.utils';
import { CloseStop } from './components/CloseStop';
import { useAnchor } from './hooks/useAnchor';
import { DROPDOWN_DROP, DROPDOWN_MAX_HEIGHT } from './sheet.constants';
import { sheetStyles, styles } from './sheet.styles';
import type { DropdownProps } from './sheet.types';
import { backdropRole, getDropdownFrame, getRectBox, toLocalRect } from './sheet.utils';

const DROPDOWN_SCALE = 0.96;

/** A popover anchored to a field; a tap outside closes it. It drops out of the field and fades back, so a row's ripple can finish as it closes. */
export const Dropdown = ({
  visible,
  anchor,
  onClose,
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
  const words = useLabels();
  const rtl = useDirection() === 'rtl';
  const theme = useTheme(themeProp);
  const windowSize = useWindowDimensions();
  const { mounted, progress } = useSpringPresence({ visible, spring: theme.motion.springs.snap, onHidden: onClosed });
  // In an app the modal covers the window. A page that pins modals over a smaller area, like a phone preview, moves it.
  const root = useAnchor();
  useReturnFocus(mounted);
  const list = useRef<HostInstance>(null);
  const open = mounted && visible && ready && !!root.rect;
  // The modal gives focus to the first thing in it, the backdrop; the list is what arrow keys should start from.
  useEffect(() => {
    if (open) focusInside(list.current);
  }, [open]);
  const fade = useGlowStyle(progress);
  const area = root.rect ?? { x: 0, y: 0, ...windowSize };
  const field = anchor && toLocalRect(anchor, area);
  const frame = field && getDropdownFrame(field, area, maxHeight, minWidth);
  // Over the field when there's no room under it, and then it comes up out of it.
  const above = frame?.bottom !== undefined;
  const arrive = useArriveStyle(progress, { y: above ? DROPDOWN_DROP : -DROPDOWN_DROP, scaleFrom: DROPDOWN_SCALE });
  if (!mounted || !field || !frame) return null;

  const dismiss = () => {
    giveFeedback('drop');
    onClose();
  };
  return (
    <ThemeScope theme={themeProp}>
      <Modal visible transparent animationType="none" onRequestClose={dismiss} testID={testID}>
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
