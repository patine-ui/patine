import { ROW_FEEL } from '@/core/animation/animation.constants';
import { FeelView } from '@/core/animation/feel';
import { DisclosureLabel } from '@/core/components/DisclosureLabel';
import { InertView } from '@/core/primitives/InertView';
import { Text } from '@/core/primitives/Text';
import { Touchable } from '@/core/primitives/Touchable';
import { View } from '@/core/primitives/View';
import { useReadMore } from './hooks/useReadMore';
import { READ_MORE_LINES, READ_MORE_LOOK } from './text.constants';
import { styles, themed } from './text.styles';
import type { ReadMoreProps } from './text.types';

/**
 * Long text that shows its first `lines` and opens to all of it: it unrolls on a spring that a second press turns around, at once
 * with reduce motion. Takes every prop of `Text`. Text that fits has no button.
 */
export const ReadMore = ({
  lines = READ_MORE_LINES,
  open: openProp,
  defaultOpen,
  onOpenChange,
  moreLabel,
  lessLabel,
  theme: themeProp,
  style,
  styles: slots,
  children,
  ...text
}: ReadMoreProps) => {
  const { theme, open, toggle, label, textId, feel, shown } = useReadMore({
    open: openProp,
    defaultOpen,
    onOpenChange,
    moreLabel,
    lessLabel,
    theme: themeProp,
  });
  return (
    <View style={style}>
      <FeelView id={textId} style={shown.style}>
        <InertView inert={shown.whole} style={shown.whole && styles.measured}>
          <Text {...text} theme={themeProp} numberOfLines={lines} onLayout={shown.onCutLayout} style={slots?.text}>
            {children}
          </Text>
        </InertView>
        <InertView inert={!shown.whole} style={!shown.whole && styles.measured}>
          <Text {...text} theme={themeProp} onLayout={shown.onAllLayout} style={slots?.text}>
            {children}
          </Text>
        </InertView>
      </FeelView>
      {shown.fits ? null : (
        <Touchable
          theme={theme}
          role="button"
          aria-expanded={open}
          aria-controls={textId}
          onPress={toggle}
          pressFeel={ROW_FEEL}
          {...feel.handlers}
          style={themed(theme).toggle}
        >
          <DisclosureLabel
            open={open}
            theme={theme}
            hover={feel.hover}
            look={READ_MORE_LOOK}
            options={{}}
            labelStyle={[styles.label, slots?.label]}
          >
            {label}
          </DisclosureLabel>
        </Touchable>
      )}
    </View>
  );
};
