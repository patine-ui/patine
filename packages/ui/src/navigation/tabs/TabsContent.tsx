import { FeelView } from '@/core/animation/feel';
import { useArriveStyle } from '@/core/animation/hooks/useArriveStyle';
import { useSpringTo } from '@/core/animation/hooks/useSpringTo';
import { useTabs } from './TabsContext';
import { PANEL_RISE } from './tabs.constants';
import { styles } from './tabs.styles';
import type { TabsContentProps } from './tabs.types';
import { tabIds } from './tabs.utils';

/** The panel shown while its tab is active. Only the active one is mounted, unless `forceMount` keeps it, hidden. */
export const TabsContent = ({ value, forceMount = false, style, children, ...rest }: TabsContentProps) => {
  const { value: active, baseId, vertical, theme } = useTabs();
  const selected = active === value;
  // At rest from the first draw; a panel switched to fades in and settles, over a few points.
  const shown = useSpringTo(selected ? 1 : 0, theme.motion.springs.snap);
  const arrive = useArriveStyle(shown, { y: PANEL_RISE, tight: true });
  if (!selected && !forceMount) return null;
  const ids = tabIds(baseId, value);
  return (
    <FeelView
      role="tabpanel"
      id={ids.panel}
      aria-labelledby={ids.tab}
      aria-hidden={!selected}
      style={[vertical && styles.fill, !selected && styles.hidden, arrive, style]}
      {...rest}
    >
      {children}
    </FeelView>
  );
};
