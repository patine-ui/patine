import type { PressFeel } from '@/core/animation/animation.types';
import { FeelView } from '@/core/animation/feel';
import { useGlowStyle } from '@/core/animation/hooks/useGlowStyle';
import { useLiftStyle } from '@/core/animation/hooks/useLiftStyle';
import { View } from '@/core/primitives/View';
import { HANDLE_FEEL, HANDLE_REST } from '@/overlays/sheet/sheet.constants';
import { sheetStyles, styles } from '@/overlays/sheet/sheet.styles';
import type { BottomSheetProps } from '@/overlays/sheet/sheet.types';

interface HandleBarProps {
  feel: PressFeel;
  theme: Parameters<typeof sheetStyles>[0];
  style?: NonNullable<BottomSheetProps['styles']>['handle'];
}

/** The bar on the sheet's edge: it firms up and grows under a mouse, and thins under a finger, as something to take hold of. */
export const HandleBar = ({ feel, theme, style }: HandleBarProps) => {
  const lifted = useLiftStyle(feel, HANDLE_FEEL);
  const warmed = useGlowStyle(feel.hover, { from: HANDLE_REST, or: feel.held });
  return (
    <FeelView style={lifted}>
      <FeelView style={warmed}>
        <View style={[styles.handle, sheetStyles(theme).handle, style]} />
      </FeelView>
    </FeelView>
  );
};
