import { ROVING_AXIS } from '@/core/a11y/a11y.constants';
import { useRovingGroup, useRovingItem } from '@/core/a11y/hooks/useRovingFocus';
import { Text } from '@/core/primitives/Text';
import { Touchable } from '@/core/primitives/Touchable';
import { View } from '@/core/primitives/View';
import { ACTIVE_TAB, CATEGORY_BAR_POSITION, EMOJI_DESIGN } from '@/pickers/emoji/emoji.constants';
import { styles, themed } from '@/pickers/emoji/emoji.styles';
import type { CategoryBarProps, CategoryTabProps } from '@/pickers/emoji/emoji.types';

/** The categories under or over the grid: a tab list, so one Tab stop with arrow keys between them. */
export const CategoryBar = ({ tabs, active, position, labels, icons, onSelect, theme, slots }: CategoryBarProps) => {
  const underlined = EMOJI_DESIGN[theme.design].activeTab === ACTIVE_TAB.underline;
  const roving = useRovingGroup(active, (next) => {
    const category = tabs.find((key) => key === next);
    if (category) onSelect(category);
  });
  return (
    <View
      role="tablist"
      style={[
        styles.bar,
        position === CATEGORY_BAR_POSITION.top ? styles.barTop : styles.barBottom,
        !underlined && styles.markedBar,
        themed(theme).bar,
        slots?.categoryBar,
      ]}
    >
      {tabs.map((key) => (
        <CategoryTab
          key={key}
          category={key}
          label={labels[key]}
          icon={icons[key]}
          selected={active === key}
          position={position}
          roving={roving}
          onPress={() => onSelect(key)}
          theme={theme}
          slots={slots}
        />
      ))}
    </View>
  );
};

const CategoryTab = ({ category, label, icon, selected, position, roving, onPress, theme, slots }: CategoryTabProps) => {
  const { activeTab } = EMOJI_DESIGN[theme.design];
  const underlined = activeTab === ACTIVE_TAB.underline;
  const pill = activeTab === ACTIVE_TAB.pill;
  const { ref, itemProps } = useRovingItem(roving, category, false, ROVING_AXIS.horizontal);
  return (
    <Touchable
      ref={ref}
      theme={theme}
      onPress={onPress}
      role="tab"
      aria-label={label}
      aria-selected={selected}
      {...itemProps}
      style={[
        styles.tab,
        !underlined && styles.markedTab,
        pill ? themed(theme).pillTab : themed(theme).tab,
        !underlined && selected && (pill ? themed(theme).pillOn : themed(theme).tabOn),
        slots?.categoryTab,
        selected && slots?.activeCategoryTab,
      ]}
    >
      {typeof icon === 'string' ? <Text style={[styles.tabIcon, !selected && styles.inactiveTab]}>{icon}</Text> : icon}
      {underlined ? (
        <View
          style={[
            styles.tabIndicator,
            position === CATEGORY_BAR_POSITION.top ? styles.tabIndicatorTop : styles.tabIndicatorBottom,
            selected && themed(theme).indicatorOn,
            slots?.categoryIndicator,
          ]}
        />
      ) : null}
    </Touchable>
  );
};
