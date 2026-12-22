import { createContext, useContext, useEffect } from 'react';
import type { ScrollViewProps } from 'react-native';

import type { SheetScrollContextValue } from '@/overlays/sheet/sheet.types';

/** The sheet with `snapPoints` around this content, on phones; null elsewhere. */
export const SheetScrollContext = createContext<SheetScrollContextValue | null>(null);

const NOTHING: Pick<ScrollViewProps, 'onScroll'> = {};

/**
 * Props for a FlatList, SectionList or ScrollView inside a BottomSheet with `snapPoints`, so a drag on it moves the sheet
 * until the sheet is at its top stop and scrolls from there, and pulling down from the list's start lowers the sheet.
 * Nothing on the web, where any scroller works as it is. Call it in a component inside the sheet.
 */
export const useSheetScroll = (): Pick<
  ScrollViewProps,
  'onScroll' | 'scrollEnabled' | 'scrollEventThrottle' | 'bounces' | 'nestedScrollEnabled'
> => {
  const sheet = useContext(SheetScrollContext);
  const register = sheet?.register;
  useEffect(() => register?.(), [register]);
  return sheet
    ? {
        onScroll: sheet.onScroll,
        scrollEnabled: sheet.scrollEnabled,
        scrollEventThrottle: 16,
        bounces: false,
        nestedScrollEnabled: true,
      }
    : NOTHING;
};
