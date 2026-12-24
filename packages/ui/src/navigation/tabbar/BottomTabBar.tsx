import { ARROW_FOCUS } from '@/core/a11y/keyboard.utils';
import { DragArea, DragRoot } from '@/core/animation/drag';
import { FeelView } from '@/core/animation/feel';
import { View } from '@/core/primitives/View';
import { ThemeScope, useLabels, useTheme } from '@/core/theme/ThemeProvider';
import { TabBarButton } from './components/TabBarButton';
import { useTabBar } from './hooks/useTabBar';
import { TABBAR_LOOK } from './tabbar.constants';
import { styles, themed } from './tabbar.styles';
import type { TabBarProps } from './tabbar.types';
import { getInsetStyle } from './tabbar.utils';

/**
 * The bar of an app's main destinations along the bottom of the screen. Icons over labels, with count or dot badges. It draws the bar; your navigator
 * shows the screen. A navigation landmark (`<nav>` on the web); items with `href` are real links.
 */
export const BottomTabBar = <T extends string>(props: TabBarProps<T>) => {
  const {
    items,
    bottomInset = 0,
    'aria-label': accessibilityLabelProp,
    theme: themeProp,
    style,
    styles: slots,
    value: _value,
    defaultValue: _defaultValue,
    onValueChange: _onValueChange,
    ...rest
  } = props;
  const words = useLabels();
  const theme = useTheme(themeProp);
  const bar = useTabBar(props, theme, false);
  const look = TABBAR_LOOK;
  const sheet = themed(theme);
  return (
    <ThemeScope theme={themeProp}>
      <View
        role="navigation"
        aria-label={accessibilityLabelProp ?? words.tabBar}
        style={[styles.bar, sheet.bar, getInsetStyle(bottomInset, 'bottom', look.height), style]}
        {...rest}
      >
        <DragRoot style={styles.items}>
          <DragArea gesture={bar.marker.drag.gesture} touchAction={bar.marker.draggable ? 'pan-y' : 'auto'}>
            <View
              ref={bar.marker.drag.node}
              role={bar.tabs ? 'tablist' : undefined}
              style={styles.items}
              {...(bar.tabs ? undefined : ARROW_FOCUS)}
            >
              {bar.marker.placed ? (
                <FeelView style={[styles.marker, sheet.marker, sheet.markerInBar, slots?.marker, bar.marker.style]} />
              ) : null}
              {items.map((item) => (
                <TabBarButton
                  key={item.value}
                  item={item}
                  selected={item.value === bar.selected}
                  tab={bar.tabs}
                  roving={bar.roving}
                  marker={bar.marker}
                  slots={slots}
                  onPress={() => bar.select(item.value)}
                  rail={false}
                />
              ))}
            </View>
          </DragArea>
        </DragRoot>
      </View>
    </ThemeScope>
  );
};
