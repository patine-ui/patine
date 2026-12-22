import { ARROW_FOCUS } from '@/core/a11y/keyboard.utils';
import { Touchable } from '@/core/primitives/Touchable';
import { AnimatedView, View } from '@/core/primitives/View';
import { SheetScrollContext } from '@/overlays/sheet/hooks/useSheetScroll';
import { sheetStyles, styles } from '@/overlays/sheet/sheet.styles';
import type { SnapSheetProps } from '@/overlays/sheet/sheet.types';
import { getBottomInset, getHeight, getSnapCut } from '@/overlays/sheet/sheet.utils';
import { SheetHeader } from './SheetHeader';

/** The sheet with `snapPoints`: as tall as its tallest stop and pushed down to the one it's at, with the footer held at the window's edge. */
export const SnapSheet = ({
  snap,
  title,
  headerLeft,
  headerRight,
  footer,
  children,
  showHandle,
  draggable,
  bottomInset,
  onClose,
  theme,
  slots,
}: SnapSheetProps) => {
  const surface = sheetStyles(theme);
  return (
    <AnimatedView style={[styles.sheetFrame, snap.frameStyle]}>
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
        aria-label={typeof title === 'string' ? title : undefined}
        accessibilityViewIsModal
        onAccessibilityEscape={onClose}
      >
        {showHandle ? <View {...snap.headerHandlers} collapsable={false} style={[styles.snapHandleStrip, styles.dragArea]} /> : null}
        {title || headerLeft || headerRight ? (
          <View {...(draggable ? snap.headerHandlers : null)} collapsable={false} style={draggable && styles.dragArea}>
            <SheetHeader title={title} headerLeft={headerLeft} headerRight={headerRight} theme={theme} slots={slots} />
          </View>
        ) : null}
        <View style={[snap.fitsContent ? styles.shrink : styles.flex, getSnapCut(snap.cut), slots?.content]}>
          <View onStartShouldSetResponder={snap.holdsTouch} style={styles.contents}>
            <SheetScrollContext.Provider value={snap.scrollContext}>{children}</SheetScrollContext.Provider>
          </View>
        </View>
        {snap.fitsContent ? <View style={styles.flex} onLayout={snap.onSpaceLayout} /> : null}
        {footer ? (
          <AnimatedView style={[surface.surface, surface.footer, getBottomInset(bottomInset), slots?.footer, snap.footerStyle]}>
            {footer}
          </AnimatedView>
        ) : null}
        {showHandle ? (
          <View {...snap.handleHandlers} collapsable={false} style={[styles.snapHandle, styles.dragArea]}>
            <Touchable
              {...snap.handle}
              theme={theme}
              ripple={false}
              hover={false}
              focusRing="inset"
              style={[styles.handleButton, surface.button]}
            >
              <View style={[styles.handle, surface.handle, slots?.handle]} />
            </Touchable>
          </View>
        ) : null}
      </View>
      <View style={[styles.filler, styles.snapFiller, surface.surface, getHeight(snap.box)]} />
    </AnimatedView>
  );
};
