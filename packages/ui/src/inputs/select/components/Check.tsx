import { FeelView } from '@/core/animation/feel';
import { useSpringPop } from '@/core/animation/hooks/useSpringPop';
import { CheckMark } from '@/core/components/CheckMark';
import { cs } from '@/core/core.styles';
import { View } from '@/core/primitives/View';
import { styles as boxStyles, themed as boxThemed } from '@/inputs/checkbox/checkbox.styles';
import { themed } from '@/inputs/select/select.styles';
import type { CheckProps } from '@/inputs/select/select.types';

/** The Checkbox's own box, whose fill and mark spring in and out. The row around it is what's pressed. */
const BoxCheck = ({ selected, theme, style }: Pick<CheckProps, 'selected' | 'theme' | 'style'>) => {
  const box = boxThemed(theme);
  const popped = useSpringPop(selected, theme.motion.springs.bounce);
  return (
    <View style={[boxStyles.box, box.box, style]}>
      <FeelView style={[boxStyles.layer, cs.ltr, box.fill, popped]}>
        <View style={[boxStyles.check, box.check]} />
      </FeelView>
    </View>
  );
};

/** A checkbox for multiple select; for single select, a tick. */
export const Check = ({ selected, multiple, theme, style }: CheckProps) => {
  const sheet = themed(theme);
  if (!multiple) {
    return (
      <View style={sheet.trailing}>
        <CheckMark on={selected} style={style} />
      </View>
    );
  }
  return <BoxCheck selected={selected} theme={theme} style={[sheet.trailing, style]} />;
};
