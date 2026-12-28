import { KeyboardAvoidingView } from 'react-native';

import { ARROW_FOCUS } from '@/core/a11y/keyboard.utils';
import { DragArea, DragRoot } from '@/core/animation/drag';
import { FeelView } from '@/core/animation/feel';
import { usePressFeel } from '@/core/animation/hooks/usePressFeel';
import { IS_WEB, KEYBOARD_AVOID_BEHAVIOR } from '@/core/core.constants';
import { useControllableState } from '@/core/hooks/useControllableState';
import { Modal } from '@/core/primitives/Modal';
import { Slot } from '@/core/primitives/Slot';
import { Pressable, View } from '@/core/primitives/View';
import { ThemeScope, useLabels, useTheme } from '@/core/theme/ThemeProvider';
import { GRAB_HAND } from '@/core/utils/cursor.utils';
import { CloseStop } from './components/CloseStop';
import { HandleBar } from './components/HandleBar';
import { ScrollBody } from './components/ScrollBody';
import { SheetCloseButton } from './components/SheetCloseButton';
import { SheetHeader } from './components/SheetHeader';
import { SnapSheet } from './components/SnapSheet';
import { useSheetPanel } from './hooks/useSheetPanel';
import { sheetStyles, styles } from './sheet.styles';
import type { BottomSheetProps } from './sheet.types';
import { getBottomInset, getHeight, getSheetBox, popupProps, resolveSheetHeight } from './sheet.utils';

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
  children,
  title,
  'aria-label': accessibilityLabel,
  headerLeft,
  headerRight,
  footer,
  showHandle = true,
  closeOnBackdropPress = true,
  height,
  scrollable = height === undefined,
  closeLabel: closeLabelProp,
  showCloseButton = true,
  styles: slots,
  theme: themeProp,
  testID,
  ...behaviour
}: Omit<BottomSheetProps, 'trigger' | 'defaultOpen'>) => {
  const words = useLabels();
  const closeLabel = closeLabelProp ?? words.close;
  const name = accessibilityLabel ?? (typeof title === 'string' ? title : undefined);
  const theme = useTheme(themeProp);
  const { mounted, dialog, draggable, bar, bottomInset, maxHeight, expandedPx, areaHeight, setArea, setFree, snap, resize, fade, onClose } =
    useSheetPanel(behaviour, theme);
  const surface = sheetStyles(theme);
  const feel = usePressFeel(theme);
  if (!mounted) return null;

  const resolvedHeight = resolveSheetHeight(height, areaHeight);
  const fills = resolvedHeight !== undefined || resize.expanded;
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
      <Modal
        visible
        transparent
        animationType="none"
        statusBarTranslucent
        // Its surface goes on behind the system bar, which would be black under it
        navigationBarTranslucent={bar > 0}
        onRequestClose={onClose}
        testID={testID}
      >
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
                    {scrollable ? (
                      <ScrollBody fills={fills}>
                        <View style={[fills && styles.fillingContent, slots?.content]}>{children}</View>
                      </ScrollBody>
                    ) : (
                      <View style={[fills ? styles.flex : styles.shrink, slots?.content]}>{children}</View>
                    )}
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
