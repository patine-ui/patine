import type { LayoutChangeEvent } from 'react-native';

import { Fab } from '@/actions/button/Fab';
import { FeelView } from '@/core/animation/feel';
import { useAwayStyle } from '@/core/animation/hooks/useAwayStyle';
import { InertView } from '@/core/primitives/InertView';
import { View } from '@/core/primitives/View';
import { useLabels, useTheme } from '@/core/theme/ThemeProvider';
import { APPSHELL_LOOK, MORE_VALUE } from '@/navigation/appshell/appshell.constants';
import { styles } from '@/navigation/appshell/appshell.styles';
import type { AppShellBarProps, AppShellSplit } from '@/navigation/appshell/appshell.types';
import { getBarValue, toBarItems, withMore } from '@/navigation/appshell/appshell.utils';
import { useAppShell, useShellInfo } from '@/navigation/appshell/hooks/useAppShell';
import { BottomTabBar } from '@/navigation/tabbar/BottomTabBar';
import { MenuMark } from './Glyphs';

interface ShellBarProps {
  split: AppShellSplit;
  /** A detail is over it, or the drawer: it slides away and stays mounted */
  away: boolean;
  height: number;
  onHeight: (height: number) => void;
  render?: (props: AppShellBarProps) => React.ReactNode;
}

/** The phone's bar: the first places, and "More" when they don't all fit. */
export const ShellBar = ({ split, away, height, onHeight, render }: ShellBarProps) => {
  const theme = useTheme();
  const words = useLabels();
  const { nav, value, select, action, label, slots } = useShellInfo();
  const { insets, setOpen } = useAppShell();
  const slide = useAwayStyle(away, height, theme.motion.springs.snap);
  const more = {
    label: words.more,
    icon: ({ color }: { color: string }) => <MenuMark color={color} />,
  };
  const bar: AppShellBarProps = {
    items: withMore(split, more),
    value: getBarValue(nav, split, value),
    onValueChange: (next) => (next === MORE_VALUE ? setOpen(true) : select(next)),
    action,
    bottomInset: insets.bottom,
    'aria-label': label,
  };
  return (
    <FeelView
      pointerEvents="box-none"
      onLayout={(e: LayoutChangeEvent) => onHeight(e.nativeEvent.layout.height)}
      style={[styles.bar, slots?.bar, slide]}
    >
      <InertView inert={away} pointerEvents="box-none">
        {render ? (
          render(bar)
        ) : (
          <View>
            {action ? (
              <View style={styles.fab}>
                <Fab
                  icon={
                    typeof action.icon === 'function'
                      ? action.icon({ selected: false, color: theme.colors.onPrimary, size: APPSHELL_LOOK.barIcon })
                      : action.icon
                  }
                  aria-label={action.label}
                  disabled={action.disabled}
                  onPress={action.onPress}
                />
              </View>
            ) : null}
            <BottomTabBar
              items={toBarItems(bar.items, APPSHELL_LOOK.barIcon)}
              value={bar.value}
              onValueChange={bar.onValueChange}
              bottomInset={bar.bottomInset}
              aria-label={bar['aria-label']}
            />
          </View>
        )}
      </InertView>
    </FeelView>
  );
};
