import { SpinRing } from '@/core/components/SpinRing';
import { View } from '@/core/primitives/View';
import { useTheme } from '@/core/theme/ThemeProvider';
import { SWITCH_LOOK } from '@/inputs/switch/switch.constants';
import { styles } from '@/inputs/switch/switch.styles';

/** What a loading switch draws in its thumb. */
export const ThumbBusy = ({ checked }: { checked: boolean }) => {
  const { colors } = useTheme();
  return (
    <View style={styles.busy}>
      <SpinRing size={SWITCH_LOOK.spinner} color={checked ? colors.primary : colors[SWITCH_LOOK.spinnerOff]} />
    </View>
  );
};
