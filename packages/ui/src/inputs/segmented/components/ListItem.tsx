import { ROVING_AXIS } from '@/core/a11y/a11y.constants';
import { useRovingItem } from '@/core/a11y/hooks/useRovingFocus';
import { FeelView, useGlowStyle, usePressFeel, useSpringTo } from '@/core/animation';
import { CHECK_MARK } from '@/core/core.constants';
import { Text } from '@/core/primitives/Text';
import { Touchable } from '@/core/primitives/Touchable';
import { View } from '@/core/primitives/View';
import { ContentColor } from '@/core/theme/ContentColor';
import { CHOICE_ICON_POSITION, CHOICE_VARIANT, LABEL_REST, LIST_DESIGN } from '@/inputs/segmented/segmented.constants';
import { styles, themed } from '@/inputs/segmented/segmented.styles';
import type { ListItemProps } from '@/inputs/segmented/segmented.types';

export const ListItem = <T,>({
  item,
  roving,
  selected,
  multiple,
  divided,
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
  const on = useSpringTo(selected ? 1 : 0, theme.motion.springs.snap);
  // A colour of the caller's own stays at full strength.
  const warmed = useGlowStyle(feel.hover, { from: slots?.itemLabel ? 1 : LABEL_REST, or: on });
  const { outlined } = LIST_DESIGN[theme.design];
  const label = segmented ? (selected ? sheet.segmentLabelOn : sheet.segmentLabel) : selected ? sheet.labelOn : sheet.label;
  // An icon above or below the label makes the item taller than the fixed segment or chip height.
  const stacked = iconPosition === CHOICE_ICON_POSITION.top || iconPosition === CHOICE_ICON_POSITION.bottom;
  const icon = typeof item.icon === 'function' ? item.icon({ selected, disabled, color: label.color }) : item.icon;
  return (
    <View onLayout={(e) => onLayout(e.nativeEvent.layout)} style={segmented && styles.segmentSlot} testID={testID}>
      <Touchable
        ref={ref}
        theme={theme}
        // A chip is a button of its own and rises; on a track the label comes up and the thumb leans over.
        pressFeel={!segmented}
        hover={!segmented}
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
          segmented ? sheet.segment : [sheet.chip, selected && sheet.chipOn],
          disabled && styles.disabledItem,
          outlined && (selected ? sheet.outlinedOn : sheet.outlinedOff),
          outlined &&
            segmented && [styles.outlinedSegment, !stacked && styles.outlinedSegmentHeight, divided ? styles.divided : styles.undivided],
          outlined && !segmented && (selected ? sheet.outlinedChipOn : sheet.outlinedChipOff),
          slots?.item,
          selected && slots?.selectedItem,
        ]}
      >
        {renderItem ? (
          renderItem({ item, selected, disabled, theme })
        ) : (
          <FeelView style={[styles.content, styles[iconPosition], sheet.content, segmented && warmed]}>
            {outlined && selected ? (
              <Text size="sm" weight="semibold" style={label}>
                {CHECK_MARK}
              </Text>
            ) : (
              <ContentColor color={label.color}>{icon}</ContentColor>
            )}
            <Text
              size="sm"
              weight={selected && !segmented ? 'semibold' : 'medium'}
              numberOfLines={1}
              style={[label, slots?.itemLabel, selected && slots?.selectedItemLabel]}
            >
              {item.label}
            </Text>
          </FeelView>
        )}
      </Touchable>
    </View>
  );
};
