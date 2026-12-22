import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { sheetStyles, styles } from '@/overlays/sheet/sheet.styles';
import type { SheetHeaderProps } from '@/overlays/sheet/sheet.types';

export const SheetHeader = ({ title, headerLeft, headerRight, theme, slots }: SheetHeaderProps) => {
  return (
    // Touches pass through all but the header's own controls, to the sheet's drag area behind it.
    <View style={[styles.header, sheetStyles(theme).header, slots?.header]} pointerEvents="box-none">
      {headerLeft ? (
        <View style={styles.headerSide} pointerEvents="box-none">
          {headerLeft}
        </View>
      ) : null}
      <View style={styles.headerTitle} pointerEvents={typeof title === 'string' ? 'none' : 'box-none'}>
        {typeof title === 'string' ? (
          <Text role="heading" aria-level={2} theme={theme} size="lg" weight="semibold" style={slots?.title} numberOfLines={1}>
            {title}
          </Text>
        ) : (
          title
        )}
      </View>
      <View style={[styles.headerSide, styles.headerRight]} pointerEvents="box-none">
        {headerRight}
      </View>
    </View>
  );
};
