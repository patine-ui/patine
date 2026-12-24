import { useEffect, useRef } from 'react';

import { currentProps } from '@/core/a11y/a11y.utils';
import { useRovingItem } from '@/core/a11y/hooks/useRovingFocus';
import { FeelView } from '@/core/animation/feel';
import { useGlowStyle } from '@/core/animation/hooks/useGlowStyle';
import { usePressFeel } from '@/core/animation/hooks/usePressFeel';
import { useSpringPop } from '@/core/animation/hooks/useSpringPop';
import { useSpringTo } from '@/core/animation/hooks/useSpringTo';
import { cs } from '@/core/core.styles';
import { Text } from '@/core/primitives/Text';
import { Touchable } from '@/core/primitives/Touchable';
import { View } from '@/core/primitives/View';
import { ContentColor } from '@/core/theme/ContentColor';
import { useLabels, useTheme } from '@/core/theme/ThemeProvider';
import { ITEM_FEEL, ITEM_REST, TABBAR_LOOK } from '@/navigation/tabbar/tabbar.constants';
import { styles, themed } from '@/navigation/tabbar/tabbar.styles';
import type { TabBarButtonProps } from '@/navigation/tabbar/tabbar.types';
import { formatBadge, getTabLabel } from '@/navigation/tabbar/tabbar.utils';

/** One destination: its icon over its label, a badge on the icon that springs in and out, and its selected color. A link with `href`. */
export const TabBarButton = ({ item, selected, tab, roving, marker, onPress, rail, slots }: TabBarButtonProps) => {
  const theme = useTheme();
  const words = useLabels();
  const look = TABBAR_LOOK;
  const sheet = themed(theme);
  // Drawn as the open one while the marker is slid over it, too.
  const lit = marker.near === undefined ? selected : marker.near === item.value;
  const grab = selected && marker.draggable;
  const tone = lit ? sheet.selected : sheet.unselected;
  const { snap, bounce } = theme.motion.springs;
  const { ref, itemProps } = useRovingItem(roving, item.value, !!item.disabled);
  // biome-ignore lint/correctness/useExhaustiveDependencies: only an item that goes gives up its place
  useEffect(() => () => marker.onItemLayout(item.value, null), [item.value]);
  const feel = usePressFeel(theme, !!item.disabled);
  const on = useSpringTo(lit ? 1 : 0, snap);
  const warmed = useGlowStyle(feel.hover, { from: slots?.label ? 1 : ITEM_REST, or: on });
  const badge = formatBadge(item.badge);
  const popped = useSpringPop(badge !== null, bounce);
  // A badge on its way out still says what it said.
  const said = useRef(badge);
  if (badge !== null) said.current = badge;
  const icon = typeof item.icon === 'function' ? item.icon({ selected: lit, color: String(tone.color) }) : item.icon;
  return (
    <Touchable
      ref={ref}
      pressFeel={ITEM_FEEL}
      // The marker leans over and the item comes up, so a tint would be a third answer.
      hover={false}
      // Picked up, the marker goes and its tint would stay behind.
      ripple={!grab}
      focusRing="inset"
      role={tab ? 'tab' : 'button'}
      {...(tab ? { 'aria-selected': selected } : currentProps(selected, 'page'))}
      disabled={item.disabled}
      aria-label={getTabLabel(item.label, item.badge, words.badge)}
      onPress={onPress}
      href={item.href}
      external={item.external}
      {...(tab ? itemProps : undefined)}
      onLayout={(e) => marker.onItemLayout(item.value, e.nativeEvent.layout)}
      onHoverIn={() => {
        feel.handlers.onHoverIn();
        marker.onItemHover(item.value, !item.disabled);
      }}
      onHoverOut={() => {
        feel.handlers.onHoverOut();
        marker.onItemHover(item.value, false);
      }}
      style={[styles.item, sheet.item, rail ? sheet.itemInRail : styles.itemInBar, grab && cs.grab, slots?.item]}
    >
      <View style={styles.icon}>
        <FeelView style={warmed}>
          <ContentColor color={String(tone.color)}>{icon}</ContentColor>
        </FeelView>
        {said.current !== null ? (
          <FeelView aria-hidden style={[said.current === '' ? styles.dot : styles.badge, sheet.badge, slots?.badge, popped]}>
            {said.current === '' ? null : (
              <Text size="xs" weight="semibold" font="numeric" style={[styles.badgeText, sheet.badgeText, slots?.badgeText]}>
                {said.current}
              </Text>
            )}
          </FeelView>
        ) : null}
      </View>
      <FeelView style={warmed}>
        <Text size={look.labelSize} weight="medium" numberOfLines={1} style={[tone, slots?.label]}>
          {item.label}
        </Text>
      </FeelView>
    </Touchable>
  );
};
