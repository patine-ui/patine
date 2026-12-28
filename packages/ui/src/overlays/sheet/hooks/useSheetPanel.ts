import { useState } from 'react';
import { useWindowDimensions } from 'react-native';

import { useReturnFocus } from '@/core/a11y/hooks/useReturnFocus';
import { useFieldInView } from '@/core/animation/hooks/useFieldInView';
import { useGlowStyle } from '@/core/animation/hooks/useGlowStyle';
import { useFeedback } from '@/core/feedback/FeedbackScope';
import { useLabels, usePlatform } from '@/core/theme/ThemeProvider';
import type { Theme } from '@/core/theme/theme.types';
import { barUnder } from '@/core/utils/window.utils';
import { DEFAULT_BOTTOM_INSET, DEFAULT_MAX_HEIGHT_RATIO, DIALOG_RISE, SHEET_PRESENTATION } from '@/overlays/sheet/sheet.constants';
import type { BottomSheetProps } from '@/overlays/sheet/sheet.types';
import { getSheetDefaults, resolvePresentation, resolveSheetHeight } from '@/overlays/sheet/sheet.utils';
import { useSheetAnimation } from './useSheetAnimation';
import { useSheetResize } from './useSheetResize';
import { useSheetSnap } from './useSheetSnap';

type SheetPanelOptions = Pick<
  BottomSheetProps,
  | 'open'
  | 'onOpenChange'
  | 'enableSwipeToClose'
  | 'draggable'
  | 'expandable'
  | 'expandedHeight'
  | 'snapPoints'
  | 'activeSnapPoint'
  | 'defaultActiveSnapPoint'
  | 'onActiveSnapPointChange'
  | 'maxHeightRatio'
  | 'bottomInset'
  | 'presentation'
  | 'onOpened'
  | 'onClosed'
  | 'returnFocusRef'
>;

/** A sheet's room, its height in it, and how it opens, snaps, is dragged and closes. */
export const useSheetPanel = (
  {
    open: visible = false,
    onOpenChange,
    enableSwipeToClose = true,
    draggable: draggableProp,
    expandable = true,
    expandedHeight,
    snapPoints,
    activeSnapPoint,
    defaultActiveSnapPoint,
    onActiveSnapPointChange,
    maxHeightRatio = DEFAULT_MAX_HEIGHT_RATIO,
    bottomInset: bottomInsetProp,
    presentation = SHEET_PRESENTATION.auto,
    onOpened,
    onClosed,
    returnFocusRef,
  }: SheetPanelOptions,
  theme: Theme
) => {
  const { giveFeedback } = useFeedback();
  const words = useLabels();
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
  const bar = barUnder(windowHeight);
  const restInset = Math.max(bottomInsetProp ?? defaults.bottomInset, bar && bar + defaults.bottomInset);
  const dialog = resolvePresentation(presentation, platform, windowWidth) === SHEET_PRESENTATION.modal;
  const { mounted, progress } = useSheetAnimation({
    visible,
    theme,
    onOpened,
    onClosed,
  });
  const expandedPx = resolveSheetHeight(expandedHeight, areaHeight) ?? areaHeight - defaults.expandedTopInset;
  const keyboard = areaHeight - (free ?? areaHeight);
  // The keyboard covers the home indicator, and the room kept for it would be an empty band.
  const bottomInset = keyboard > 0 ? Math.min(restInset, DEFAULT_BOTTOM_INSET) : restInset;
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
  const fade = useGlowStyle(progress);
  useReturnFocus(mounted, returnFocusRef);
  useFieldInView(mounted);
  return {
    mounted,
    dialog,
    draggable,
    bar,
    bottomInset,
    maxHeight,
    expandedPx,
    areaHeight,
    setArea,
    setFree,
    snap,
    resize,
    fade,
    onClose,
  };
};
