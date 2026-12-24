import { ROVING_AXIS } from '@/core/a11y/a11y.constants';
import { useRovingGroup, useRovingItem } from '@/core/a11y/hooks/useRovingFocus';
import { FeelView } from '@/core/animation/feel';
import { useMarker } from '@/core/hooks/useMarker';
import { Text } from '@/core/primitives/Text';
import { Touchable } from '@/core/primitives/Touchable';
import { View } from '@/core/primitives/View';
import { CATEGORY_BAR_POSITION, EMOJI_FEEL } from '@/pickers/emoji/emoji.constants';
import { styles, themed } from '@/pickers/emoji/emoji.styles';
import type { CategoryBarProps, CategoryTabProps } from '@/pickers/emoji/emoji.types';

/** The categories under or over the grid: a tab list, so one Tab stop with arrow keys between them. */
export const CategoryBar = ({ tabs, active, position, labels, icons, onSelect, theme, slots }: CategoryBarProps) => {
  const roving = useRovingGroup(active, (next) => {
    const category = tabs.find((key) => key === next);
    if (category) onSelect(category);
  });
  const marker = useMarker(active, false, theme);
  return (
    <View
      role="tablist"
      style={[styles.bar, position === CATEGORY_BAR_POSITION.top ? styles.barTop : styles.barBottom, themed(theme).bar, slots?.categoryBar]}
    >
      {marker.placed ? (
        <FeelView
          pointerEvents="none"
          style={[
            styles.tabMarker,
            position === CATEGORY_BAR_POSITION.top ? styles.tabIndicatorTop : styles.tabIndicatorBottom,
            marker.style,
          ]}
        >
          <View style={[styles.tabIndicator, themed(theme).indicatorOn, slots?.categoryIndicator]} />
        </FeelView>
      ) : null}
      {tabs.map((key) => (
        <CategoryTab
          key={key}
          category={key}
          label={labels[key]}
          icon={icons[key]}
          selected={active === key}
          marker={marker}
          roving={roving}
          onPress={() => onSelect(key)}
          theme={theme}
          slots={slots}
        />
      ))}
    </View>
  );
};

const CategoryTab = ({ category, label, icon, selected, marker, roving, onPress, theme, slots }: CategoryTabProps) => {
  const { ref, itemProps } = useRovingItem(roving, category, false, ROVING_AXIS.horizontal);
  return (
    <Touchable
      ref={ref}
      theme={theme}
      pressFeel={EMOJI_FEEL}
      onPress={onPress}
      onLayout={(e) => marker.onItemLayout(category, e.nativeEvent.layout)}
      onHoverIn={() => marker.onItemHover(category, true)}
      onHoverOut={() => marker.onItemHover(category, false)}
      role="tab"
      aria-label={label}
      aria-selected={selected}
      {...itemProps}
      style={[styles.tab, themed(theme).tab, slots?.categoryTab, selected && slots?.activeCategoryTab]}
    >
      {typeof icon === 'string' ? <Text style={[styles.tabIcon, !selected && styles.inactiveTab]}>{icon}</Text> : icon}
    </Touchable>
  );
};
