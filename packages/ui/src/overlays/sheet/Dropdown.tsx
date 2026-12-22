import { useEffect, useRef } from 'react';
import type { HostInstance } from 'react-native';
import { useWindowDimensions } from 'react-native';

import { useReturnFocus } from '@/core/a11y/hooks/useReturnFocus';
import { ARROW_FOCUS, focusInside } from '@/core/a11y/keyboard.utils';
import { FeelView, useArriveStyle, useGlowStyle, useSpringPresence } from '@/core/animation';
import { Modal } from '@/core/primitives/Modal';
import { Pressable, View } from '@/core/primitives/View';
import { ThemeScope, useComponentTheme, useDirection, useLabels } from '@/core/theme/ThemeProvider';
import { fromLeft } from '@/core/utils/style.utils';
import { useAnchor } from './hooks/useAnchor';
import { DROPDOWN_DROP, DROPDOWN_MAX_HEIGHT } from './sheet.constants';
import { sheetStyles, styles } from './sheet.styles';
import type { DropdownProps } from './sheet.types';
import { getDropdownFrame, getRectBox, toLocalRect } from './sheet.utils';

const DROPDOWN_FROM = { y: -DROPDOWN_DROP, scaleFrom: 0.98 };

/** A popover anchored to a field; a tap outside closes it. It drops out of the field and fades back, so a row's ripple can finish as it closes. */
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
  const arrive = useArriveStyle(progress, DROPDOWN_FROM);
  if (!mounted || !anchor) return null;
  const area = root.rect ?? { x: 0, y: 0, ...windowSize };
  const field = toLocalRect(anchor, area);

  return (
    <ThemeScope theme={themeOverride}>
      <Modal visible transparent animationType="none" onRequestClose={onClose} testID={testID}>
        {/* One view around the field and the list, so arrow keys go between them */}
        <View ref={root.ref} onLayout={root.measure} style={styles.fill} pointerEvents="box-none" {...ARROW_FOCUS}>
          {/* Escape closes it for a keyboard, so arrows, Home and Tab skip the backdrop */}
          <Pressable style={styles.fill} onPress={onClose} disabled={!visible} tabIndex={-1} role="button" aria-label={words.close} />
          {overlay ? <FeelView style={[styles.dropdownOverlay, fade, fromLeft(getRectBox(field), rtl)]}>{overlay}</FeelView> : null}
          <FeelView
            ref={list}
            pointerEvents={visible ? 'auto' : 'none'}
            style={[
              styles.dropdown,
              fromLeft(getDropdownFrame(field, area, maxHeight, minWidth), rtl),
              sheetStyles(theme).dropdown,
              style,
              // Once it's placed.
              ready && root.rect ? arrive : styles.unplaced,
            ]}
          >
            {children}
          </FeelView>
        </View>
      </Modal>
    </ThemeScope>
  );
};
