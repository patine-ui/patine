import { useState } from 'react';
import { KeyboardAvoidingView, useWindowDimensions } from 'react-native';

import { useReturnFocus } from '@/core/a11y/hooks/useReturnFocus';
import { ARROW_FOCUS } from '@/core/a11y/keyboard.utils';
import { DragArea, DragRoot } from '@/core/animation/drag';
import { FeelView } from '@/core/animation/feel';
import { useFieldInView } from '@/core/animation/hooks/useFieldInView';
import { useGlowStyle } from '@/core/animation/hooks/useGlowStyle';
import { usePressFeel } from '@/core/animation/hooks/usePressFeel';
import { IS_WEB, KEYBOARD_AVOID_BEHAVIOR } from '@/core/core.constants';
import { giveFeedback } from '@/core/feedback/feedback';
import { useControllableState } from '@/core/hooks/useControllableState';
import { Modal } from '@/core/primitives/Modal';
import { Slot } from '@/core/primitives/Slot';
import { Pressable, View } from '@/core/primitives/View';
import { ThemeScope, useLabels, usePlatform, useTheme } from '@/core/theme/ThemeProvider';
import { GRAB_HAND } from '@/core/utils/cursor.utils';
import { CloseStop } from './components/CloseStop';
import { HandleBar } from './components/HandleBar';
import { SheetCloseButton } from './components/SheetCloseButton';
import { SheetHeader } from './components/SheetHeader';
import { SnapSheet } from './components/SnapSheet';
import { useSheetAnimation } from './hooks/useSheetAnimation';
import { useSheetResize } from './hooks/useSheetResize';
import { useSheetSnap } from './hooks/useSheetSnap';
import { DEFAULT_MAX_HEIGHT_RATIO, DIALOG_RISE, SHEET_PRESENTATION } from './sheet.constants';
import { sheetStyles, styles } from './sheet.styles';
import type { BottomSheetProps } from './sheet.types';
import {
  getBottomInset,
  getHeight,
  getSheetBox,
  getSheetDefaults,
  popupProps,
  resolvePresentation,
  resolveSheetHeight,
} from './sheet.utils';

/**
 * A sheet that slides up from the bottom, drags to resize and swipes away; a centered card on wide web windows. Give it a
 * `trigger` to open itself, or control it with `open` + `onOpenChange`.
 */
export const BottomSheet = ({ open, defaultOpen = false, onOpenChange, trigger, ...rest }: BottomSheetProps) => {
  const [visible, setVisible] = useControllableState(open, defaultOpen, onOpenChange);
  return (
    <>
      {trigger ? (
        <Slot onPress={() => setVisible(true)} aria-expanded={visible} {...popupProps('dialog')}>
          {trigger}
        </Slot>
      ) : null}
      <SheetPanel {...rest} open={visible} onOpenChange={setVisible} />
    </>
  );
};

const SheetPanel = ({
  open: visible = false,
  onOpenChange,
  children,
  title,
  'aria-label': accessibilityLabel,
  headerLeft,
  headerRight,
  footer,
  enableSwipeToClose = true,
  draggable: draggableProp,
  expandable = true,
  expandedHeight,
  snapPoints,
  activeSnapPoint,
  defaultActiveSnapPoint,
  onActiveSnapPointChange,
  showHandle = true,
  closeOnBackdropPress = true,
  maxHeightRatio = DEFAULT_MAX_HEIGHT_RATIO,
  height,
  bottomInset: bottomInsetProp,
  presentation = SHEET_PRESENTATION.auto,
  closeLabel: closeLabelProp,
  showCloseButton = true,
  styles: slots,
  theme: themeProp,
  onOpened,
  onClosed,
  testID,
}: Omit<BottomSheetProps, 'trigger' | 'defaultOpen'>) => {
  const words = useLabels();
  const closeLabel = closeLabelProp ?? words.close;
  const name = accessibilityLabel ?? (typeof title === 'string' ? title : undefined);
  const theme = useTheme(themeProp);
  const onClose = () => {
    giveFeedback('drop');
    onOpenChange?.(false);
  };
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  // The room the modal really has: the window on native, but on the web it can be a smaller host (a phone mock-up in a page).
  const [area, setArea] = useState<number>();
  /** What the keyboard leaves of it */
  const [free, setFree] = useState<number>();
  const areaHeight = area ?? windowHeight;
  const platform = usePlatform();
  const defaults = getSheetDefaults(platform);
  const draggable = draggableProp ?? defaults.draggable;
  const bottomInset = bottomInsetProp ?? defaults.bottomInset;
  const dialog = resolvePresentation(presentation, platform, windowWidth) === SHEET_PRESENTATION.modal;
  const { mounted, progress } = useSheetAnimation({
    visible,
    theme,
    onOpened,
    onClosed,
  });
  const expandedPx = resolveSheetHeight(expandedHeight, areaHeight) ?? areaHeight - defaults.expandedTopInset;
  const keyboard = areaHeight - (free ?? areaHeight);
  // Above the keyboard it keeps clear of the top, instead of sliding off it.
  const maxHeight = Math.min(areaHeight * maxHeightRatio, keyboard > 0 ? areaHeight - keyboard - defaults.expandedTopInset : areaHeight);
  const snap = useSheetSnap({
    snapPoints: dialog ? undefined : snapPoints,
    activeSnapPoint,
    defaultActiveSnapPoint,
    onActiveSnapPointChange,
    mounted,
    visible,
    progress,
    spring: theme.motion.springs.heavy,
    area: areaHeight,
    topInset: defaults.expandedTopInset,
    keyboard,
    maxContent: areaHeight * DEFAULT_MAX_HEIGHT_RATIO,
    canClose: enableSwipeToClose,
    onClose,
    label: words.sheetHeight,
  });
  const resize = useSheetResize({
    active: mounted && visible && !snap,
    progress,
    spring: theme.motion.springs.heavy,
    distance: dialog ? DIALOG_RISE : undefined,
    draggable: !dialog,
    expandable: expandable && !dialog,
    swipeToClose: enableSwipeToClose && !dialog,
    expandedHeight: expandedPx,
    onClose,
  });
  const surface = sheetStyles(theme);
  const feel = usePressFeel(theme);
  const fade = useGlowStyle(progress);
  useReturnFocus(mounted);
  useFieldInView(mounted);

  if (!mounted) return null;
  const resolvedHeight = resolveSheetHeight(height, areaHeight);
  const closeButton =
    dialog && showCloseButton && !headerRight ? <SheetCloseButton label={closeLabel} onPress={onClose} theme={theme} /> : null;
  const right = headerRight ?? closeButton;
  // On the web the backdrop is skipped by Tab, so a sheet with no ✕ gets a stop of its own, which names it instead.
  const closeStop = IS_WEB && showCloseButton && !closeButton;
  const backdropButton = closeOnBackdropPress && !closeStop;

  const header =
    title || headerLeft || right ? (
      <SheetHeader title={title} headerLeft={headerLeft} headerRight={right} theme={theme} slots={slots} />
    ) : null;
  // Only a pointer takes hold of it: a keyboard closes the sheet with Escape.
  const grip =
    !dialog && showHandle ? (
      <Pressable accessible={false} tabIndex={-1} {...feel.handlers} {...GRAB_HAND} style={[styles.handleArea, styles.dragArea]}>
        <HandleBar feel={feel} theme={theme} style={slots?.handle} />
      </Pressable>
    ) : null;

  return (
    <ThemeScope theme={themeProp}>
      <Modal visible transparent animationType="none" statusBarTranslucent onRequestClose={onClose} testID={testID}>
        <DragRoot style={styles.fill}>
          <KeyboardAvoidingView
            behavior={KEYBOARD_AVOID_BEHAVIOR}
            style={styles.fill}
            onLayout={(e) => setArea(e.nativeEvent.layout.height)}
          >
            <FeelView style={[styles.fill, surface.backdrop, (snap ?? resize).dimStyle, slots?.backdrop]}>
              {/* Only a button when it closes the sheet, so a screen reader never lands on a "Close" that does nothing */}
              <Pressable
                style={styles.fill}
                onPress={closeOnBackdropPress ? onClose : undefined}
                accessible={backdropButton}
                tabIndex={-1}
                role={backdropButton ? 'button' : undefined}
                aria-label={backdropButton ? closeLabel : undefined}
              />
            </FeelView>
            <View
              style={dialog ? styles.dialogContainer : styles.container}
              pointerEvents="box-none"
              onLayout={(e) => setFree(e.nativeEvent.layout.height)}
            >
              {/* Two layers: the frame slides and drags, the sheet clips its content */}
              {snap ? (
                <SnapSheet
                  snap={snap}
                  title={title}
                  name={name}
                  headerLeft={headerLeft}
                  headerRight={headerRight}
                  footer={footer}
                  showHandle={showHandle}
                  draggable={draggable}
                  bottomInset={bottomInset}
                  onClose={onClose}
                  theme={theme}
                  slots={slots}
                >
                  {children}
                </SnapSheet>
              ) : (
                <FeelView style={[styles.sheetFrame, resize.frameStyle, dialog && fade]}>
                  <View
                    ref={resize.sheetRef}
                    {...ARROW_FOCUS}
                    onLayout={resize.onLayout}
                    style={[
                      styles.sheet,
                      surface.surface,
                      getSheetBox(resize.expanded, expandedPx, maxHeight, resolvedHeight),
                      dialog ? surface.dialog : [surface.sheet, getBottomInset(bottomInset)],
                      slots?.sheet,
                    ]}
                    role="dialog"
                    aria-modal
                    aria-label={name}
                    accessibilityViewIsModal
                    onAccessibilityEscape={onClose}
                  >
                    {grip && draggable ? null : (
                      <View style={dialog && styles.dialogHeader} pointerEvents="box-none">
                        {grip ? <DragArea gesture={resize.gesture}>{grip}</DragArea> : null}
                        {header}
                      </View>
                    )}
                    {grip && draggable ? (
                      <DragArea gesture={resize.gesture}>
                        <View collapsable={false} {...GRAB_HAND} style={styles.dragArea}>
                          {grip}
                          {header}
                        </View>
                      </DragArea>
                    ) : null}
                    <View style={[resolvedHeight || resize.expanded ? styles.flex : styles.shrink, slots?.content]}>{children}</View>
                    {footer ? <View style={[surface.footer, slots?.footer]}>{footer}</View> : null}
                  </View>
                  {dialog ? null : <View style={[styles.filler, surface.surface, getHeight(expandedPx)]} />}
                </FeelView>
              )}
            </View>
            {closeStop ? <CloseStop label={closeLabel} onPress={onClose} theme={theme} /> : null}
          </KeyboardAvoidingView>
        </DragRoot>
      </Modal>
    </ThemeScope>
  );
};
