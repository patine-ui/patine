import { styles } from '@/actions/button/button.styles';
import { FeelView } from '@/core/animation/feel';
import { useSpringPop } from '@/core/animation/hooks/useSpringPop';
import { CheckMark } from '@/core/components/CheckMark';
import { cs } from '@/core/core.styles';
import { View } from '@/core/primitives/View';
import { useContentColor } from '@/core/theme/ContentColor';
import { useTheme } from '@/core/theme/ThemeProvider';
import { strokeOf } from '@/core/utils/style.utils';

/** Two sheets that turn into the library's check once the value is copied, drawn with views, so they're the same in every font. */
export const CopyMark = ({ copied }: { copied: boolean }) => {
  const theme = useTheme();
  const color = useContentColor() ?? theme.colors.text;
  const sheets = useSpringPop(!copied, theme.motion.springs.snap);
  return (
    <View aria-hidden style={styles.mark}>
      <FeelView style={[cs.fill, sheets]}>
        <View style={[styles.sheet, styles.sheetBehind, strokeOf(color)]} />
        <View style={[styles.sheet, styles.sheetFront, strokeOf(color)]} />
      </FeelView>
      <CheckMark on={copied} color={color} />
    </View>
  );
};
