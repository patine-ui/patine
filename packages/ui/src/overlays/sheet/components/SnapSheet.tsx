import { ARROW_FOCUS } from '@/core/a11y/keyboard.utils';
import { DragArea } from '@/core/animation/drag';
import { FeelView } from '@/core/animation/feel';
import { usePressFeel } from '@/core/animation/hooks/usePressFeel';
import { Touchable } from '@/core/primitives/Touchable';
import { View } from '@/core/primitives/View';
import { GRAB_HAND } from '@/core/utils/cursor.utils';
import { SheetScrollContext } from '@/overlays/sheet/hooks/useSheetScroll';
import { sheetStyles, styles } from '@/overlays/sheet/sheet.styles';
import type { SnapSheetProps } from '@/overlays/sheet/sheet.types';
import { getBottomInset, getHeight, getSnapCut } from '@/overlays/sheet/sheet.utils';
import { HandleBar } from './HandleBar';
import { SheetHeader } from './SheetHeader';

/** The sheet with `snapPoints`: as tall as its tallest stop and pushed down to the one it's at, with the footer held at the window's edge. */
export const SnapSheet = ({
  snap,
  title,
  headerLeft,
  headerRight,
  footer,
  name,
  children,
  showHandle,
  draggable,
  bottomInset,
  onClose,
  theme,
  slots,
}: SnapSheetProps) => {
  const surface = sheetStyles(theme);
  const feel = usePressFeel(theme);
  const header =
    title || headerLeft || headerRight ? (
      <SheetHeader title={title} headerLeft={headerLeft} headerRight={headerRight} theme={theme} slots={slots} />
    ) : null;
  return (
    <FeelView style={[styles.sheetFrame, snap.frameStyle]}>
      <View
        ref={snap.sheetRef}
        {...ARROW_FOCUS}
        {...snap.contentHandlers}
        style={[
          styles.sheet,
          surface.surface,
          getHeight(snap.box),
          surface.sheet,
          footer ? null : getBottomInset(bottomInset),
          slots?.sheet,
        ]}
        role="dialog"
        aria-modal
        aria-label={name}
        accessibilityViewIsModal
        onAccessibilityEscape={onClose}
      >
        <DragArea gesture={snap.headerGesture}>
          <View collapsable={false} {...(draggable ? GRAB_HAND : null)} style={draggable && styles.dragArea}>
            {showHandle ? <View style={styles.snapHandleStrip} /> : null}
            {header && draggable ? header : null}
          </View>
        </DragArea>
        {draggable ? null : header}
        <View style={[snap.fitsContent ? styles.shrink : styles.flex, getSnapCut(snap.cut), slots?.content]}>
          <View onStartShouldSetResponder={snap.holdsTouch} style={styles.contents}>
            <SheetScrollContext.Provider value={snap.scrollContext}>{children}</SheetScrollContext.Provider>
          </View>
        </View>
        {snap.fitsContent ? <View style={styles.flex} onLayout={snap.onSpaceLayout} /> : null}
        {footer ? (
          <FeelView style={[surface.surface, surface.footer, getBottomInset(bottomInset), slots?.footer, snap.footerStyle]}>
            {footer}
          </FeelView>
        ) : null}
        {showHandle ? (
          <DragArea gesture={snap.handleGesture}>
            <View collapsable={false} style={[styles.snapHandle, styles.dragArea]}>
              <Touchable
                {...snap.handle}
                {...feel.handlers}
                {...GRAB_HAND}
                theme={theme}
                ripple={false}
                hover={false}
                focusRing="inset"
                style={[styles.handleButton, surface.button, styles.dragArea]}
              >
                <HandleBar feel={feel} theme={theme} style={slots?.handle} />
              </Touchable>
            </View>
          </DragArea>
        ) : null}
      </View>
      <View style={[styles.filler, surface.surface, getHeight(snap.box)]} />
    </FeelView>
  );
};
