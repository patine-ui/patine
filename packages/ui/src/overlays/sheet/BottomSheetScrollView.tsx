import type { ScrollProps } from '@/core/primitives/primitives.types';
import { Scroll } from '@/core/primitives/Scroll';
import { useSheetScroll } from './hooks/useSheetScroll';

/** A ScrollView for a BottomSheet with `snapPoints`: a drag on it moves the sheet or scrolls, whichever is next. For a list, spread `useSheetScroll()` on it. */
export const BottomSheetScrollView = ({ onScroll, scrollEnabled = true, ...rest }: ScrollProps) => {
  const sheet = useSheetScroll();
  return (
    <Scroll
      {...rest}
      {...sheet}
      scrollEnabled={scrollEnabled && sheet.scrollEnabled !== false}
      onScroll={(e) => {
        sheet.onScroll?.(e);
        onScroll?.(e);
      }}
    />
  );
};
