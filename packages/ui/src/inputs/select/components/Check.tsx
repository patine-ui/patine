import { FeelView, useSpringPop } from '@/core/animation';
import { CHECK_MARK } from '@/core/core.constants';
import { cs } from '@/core/core.styles';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { styles as boxStyles, themed as boxThemed } from '@/inputs/checkbox/checkbox.styles';
import { styles, themed } from '@/inputs/select/select.styles';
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

/** A checkbox for multiple select; for single select, a radio or a tick. */
export const Check = ({ selected, multiple, radio, theme, style }: CheckProps) => {
  const sheet = themed(theme);
  if (!multiple && radio) {
    return (
      <View style={[styles.radio, sheet.trailing, selected ? sheet.radioOn : sheet.radioOff, style]}>
        {selected ? <View style={[styles.radioDot, sheet.dot]} /> : null}
      </View>
    );
  }
  if (!multiple) {
    return (
      <Text weight="semibold" color="primary" style={[sheet.trailing, style]}>
        {CHECK_MARK}
      </Text>
    );
  }
  return <BoxCheck selected={selected} theme={theme} style={[sheet.trailing, style]} />;
};
