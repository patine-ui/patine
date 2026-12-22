import type { MouseEvent } from 'react-native';

import { FeelView, useGlowStyle, usePressFeel, useSpringTo, withFeel } from '@/core/animation';
import { Text } from '@/core/primitives/Text';
import { Touchable } from '@/core/primitives/Touchable';
import { ContentColor } from '@/core/theme/ContentColor';
import { isTextContent } from '@/core/utils/text.utils';
import { useTabsTrigger } from './hooks/useTabsTrigger';
import { LABEL_REST, TABS_VARIANT } from './tabs.constants';
import { styles, themed } from './tabs.styles';
import type { TabsTriggerProps } from './tabs.types';

/** One tab. Only the active tab is in the Tab order; arrow keys, Home and End move between tabs and select them. */
export const TabsTrigger = ({ value, disabled = false, icon, children, style, styles: slots, ...rest }: TabsTriggerProps) => {
  const { tabs, ref, look, selected, ids, onTabLayout, onContentLayout, itemProps } = useTabsTrigger(value, disabled, rest);
  const { theme } = tabs;
  const sheet = themed(theme);
  const pills = tabs.variant === TABS_VARIANT.pills;
  const labelColor = selected ? (pills ? sheet.pillsActive : sheet.underlineActive) : sheet.idle;
  const feel = usePressFeel(theme, disabled);
  const on = useSpringTo(selected ? 1 : 0, theme.motion.springs.snap);
  // A colour of the caller's own stays at full strength.
  const warmed = useGlowStyle(feel.hover, { from: slots?.label ? 1 : LABEL_REST, or: on });

  return (
    <Touchable
      theme={theme}
      role="tab"
      // Inset, since the list clips anything drawn outside a tab.
      focusRing="inset"
      id={ids.tab}
      aria-controls={ids.panel}
      aria-selected={selected}
      disabled={disabled}
      onPress={() => tabs.select(value)}
      onLayout={onTabLayout}
      // The label comes up and the marker leans over, so a tint would be a third answer.
      hover={false}
      {...rest}
      {...withFeel(feel, {
        ...rest,
        onHoverIn: (e: MouseEvent) => {
          tabs.indicator.onTabHover(value, !disabled);
          rest.onHoverIn?.(e);
        },
        onHoverOut: (e: MouseEvent) => {
          tabs.indicator.onTabHover(value, false);
          rest.onHoverOut?.(e);
        },
      })}
      ref={ref}
      {...itemProps}
      style={[styles.trigger, pills ? sheet.pillsTab : sheet.underlineTab, !tabs.vertical && look.fullWidth && styles.fill, style]}
    >
      <FeelView onLayout={onContentLayout} style={[styles.label, sheet.label, warmed]}>
        <ContentColor color={labelColor.color}>{icon}</ContentColor>
        {isTextContent(children) ? (
          <Text size="sm" weight="medium" numberOfLines={1} style={[labelColor, slots?.label]}>
            {children}
          </Text>
        ) : (
          children
        )}
      </FeelView>
    </Touchable>
  );
};
