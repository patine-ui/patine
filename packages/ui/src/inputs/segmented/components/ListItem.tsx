import { useEffect } from 'react';

import { ROVING_AXIS } from '@/core/a11y/a11y.constants';
import { useRovingItem } from '@/core/a11y/hooks/useRovingFocus';
import { DURATION } from '@/core/animation/animation.constants';
import { FeelView } from '@/core/animation/feel';
import { useGlowStyle } from '@/core/animation/hooks/useGlowStyle';
import { useHoverTransition } from '@/core/animation/hooks/useHoverTransition';
import { usePressFeel } from '@/core/animation/hooks/usePressFeel';
import { useSpringTo } from '@/core/animation/hooks/useSpringTo';
import { COLOR_CHANGES } from '@/core/core.constants';
import { cs } from '@/core/core.styles';
import { Text } from '@/core/primitives/Text';
import { Touchable } from '@/core/primitives/Touchable';
import { View } from '@/core/primitives/View';
import { ContentColor } from '@/core/theme/ContentColor';
import { ThemeScope } from '@/core/theme/ThemeProvider';
import { CHOICE_ICON_POSITION, CHOICE_VARIANT, LABEL_REST } from '@/inputs/segmented/segmented.constants';
import { styles, themed } from '@/inputs/segmented/segmented.styles';
import type { ListItemProps } from '@/inputs/segmented/segmented.types';

export const ListItem = <T,>({
  item,
  roving,
  selected,
  lit,
  grab,
  multiple,
  variant,
  iconPosition,
  renderItem,
  onPress,
  onLayout,
  onHover,
  theme,
  slots,
  testID,
}: ListItemProps<T>) => {
  const sheet = themed(theme);
  const disabled = !!item.disabled;
  const { ref, itemProps } = useRovingItem(roving, item.label, disabled, ROVING_AXIS.horizontal);
  const segmented = variant === CHOICE_VARIANT.segmented;
  const feel = usePressFeel(theme, disabled);
  const on = useSpringTo(lit ? 1 : 0, theme.motion.springs.snap);
  // A colour of the caller's own stays at full strength.
  const warmed = useGlowStyle(feel.hover, { from: slots?.itemLabel ? 1 : LABEL_REST, or: on });

  // biome-ignore lint/correctness/useExhaustiveDependencies: only an item that goes gives up its place
  useEffect(() => () => onLayout(null), []);

  const eased = useHoverTransition(DURATION.fast, COLOR_CHANGES);
  const label = segmented ? sheet.segmentLabel : selected ? sheet.labelOn : sheet.label;
  // An icon above or below the label makes the item taller than the fixed segment or chip height.
  const stacked = iconPosition === CHOICE_ICON_POSITION.top || iconPosition === CHOICE_ICON_POSITION.bottom;
  const icon = typeof item.icon === 'function' ? item.icon({ selected: lit, disabled, color: label.color }) : item.icon;
  return (
    <View onLayout={(e) => onLayout(e.nativeEvent.layout)} style={segmented && styles.segmentSlot} testID={testID}>
      <Touchable
        ref={ref}
        theme={theme}
        // A chip is a button of its own and rises; on a track the label comes up and the thumb leans over.
        pressFeel={!segmented}
        hover={!segmented}
        // Picked up, the thumb goes and its tint would stay behind.
        ripple={!grab}
        onHoverIn={() => {
          feel.handlers.onHoverIn();
          onHover(!disabled);
        }}
        onHoverOut={() => {
          feel.handlers.onHoverOut();
          onHover(false);
        }}
        disabled={disabled}
        onPress={onPress}
        role={multiple ? 'checkbox' : 'radio'}
        aria-checked={selected}
        aria-label={item.label}
        {...itemProps}
        style={[
          styles.item,
          styles[iconPosition],
          sheet.item,
          stacked ? sheet.stacked : segmented ? styles.segment : styles.chip,
          segmented ? sheet.segment : [eased, sheet.chip, selected && sheet.chipOn],
          disabled && styles.disabledItem,
          grab && cs.grab,
          slots?.item,
          selected && slots?.selectedItem,
        ]}
      >
        {renderItem ? (
          // On the filled chip, what the app draws in the text colours takes the label's: they would be lost on the fill.
          <ThemeScope theme={selected && !segmented ? { colors: { text: label.color, textSecondary: label.color } } : undefined}>
            {renderItem({ item, selected, disabled, theme })}
          </ThemeScope>
        ) : (
          <FeelView style={[styles.content, styles[iconPosition], sheet.content, segmented && warmed]}>
            <ContentColor color={label.color}>{icon}</ContentColor>
            <Text size="sm" weight="medium" numberOfLines={1} style={[eased, label, slots?.itemLabel, lit && slots?.selectedItemLabel]}>
              {item.label}
            </Text>
          </FeelView>
        )}
      </Touchable>
    </View>
  );
};
