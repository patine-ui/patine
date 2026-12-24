import { FeelView } from '@/core/animation/feel';
import { useSwipeSheet, useSwipeSide } from '@/core/animation/hooks/useSwipeSide';
import type { SwipeRow, SwipeWay } from '@/core/animation/swipe.types';
import { softRow } from '@/core/components/softRow.styles';
import { IS_WEB } from '@/core/core.constants';
import { cs } from '@/core/core.styles';
import { InertView } from '@/core/primitives/InertView';
import { Text } from '@/core/primitives/Text';
import { Touchable } from '@/core/primitives/Touchable';
import { View } from '@/core/primitives/View';
import { ContentColor } from '@/core/theme/ContentColor';
import type { Theme } from '@/core/theme/theme.types';
import { inkOf } from '@/core/utils/style.utils';
import { SWIPE_LOOK } from '@/display/swipeable/swipeable.constants';
import { styles } from '@/display/swipeable/swipeable.styles';
import type { SwipeAction, SwipeActionProps, SwipeSideProps } from '@/display/swipeable/swipeable.types';
import { edgeOf, getActionContent, getChip, getSheet } from '@/display/swipeable/swipeable.utils';

interface MarkProps {
  row: SwipeRow;
  way: SwipeWay;
  /** It's where the row starts, whichever side that is */
  start: boolean;
  theme: Theme;
}

/** The bar at a side that opens: always there, for a finger too. */
export const SwipeBar = ({ row, way, start, theme }: MarkProps) => {
  const { bar } = useSwipeSide(row, way, { rest: theme.colors.handle, holding: theme.colors.primary });
  return (
    <FeelView pointerEvents="none" aria-hidden style={[styles.bar, softRow(theme).bar, start ? styles.barStart : styles.barEnd, bar]} />
  );
};

/** What the bar becomes under a mouse: a chip for each action, in its colour. */
export const SwipeChips = ({ row, way, start, theme, actions }: MarkProps & { actions: readonly SwipeAction[] }) => {
  const { chips } = useSwipeSide(row, way, { rest: theme.colors.handle, holding: theme.colors.primary });
  return (
    <FeelView
      pointerEvents="none"
      aria-hidden
      style={[styles.chips, start ? styles.chipsStart : styles.chipsEnd, row.still && styles.chipsAbove, chips]}
    >
      {[...actions].reverse().map((action) => (
        <View key={action.label} style={[styles.chip, getChip(action, actions.length === 1, theme.colors)]} />
      ))}
    </FeelView>
  );
};

/** One action: a sheet as wide as the row, moved until its share of the pull shows, with its label in the middle of that. */
const SwipeSheet = ({ row, way, action, index, count, open, theme, corner, onRun, onKeyDown, join }: SwipeActionProps) => {
  const { sheet, label } = useSwipeSheet(row, way, index, count);
  const ink = getActionContent(action, theme.colors);
  return (
    <FeelView
      pointerEvents="box-none"
      style={[cs.fill, cs.clip, softRow(theme).corner, corner, getSheet(action, index, count, theme.colors), sheet]}
    >
      <Touchable
        ref={join(way, index)}
        theme={theme}
        role="button"
        aria-label={action.label}
        tabIndex={open ? 0 : -1}
        focusRing={false}
        minTarget={false}
        onPress={() => onRun(action)}
        onKeyDown={(e) => onKeyDown(e, way, index)}
        style={[cs.fill, cs.noOutline]}
      >
        {({ focusVisible }) => (
          <FeelView style={[styles.label, label]}>
            {focusVisible ? <View style={[styles.labelRing, edgeOf(ink, theme)]} /> : null}
            <ContentColor color={ink}>{action.icon}</ContentColor>
            <Text size={SWIPE_LOOK.labelSize} weight="medium" numberOfLines={1} style={inkOf(ink)}>
              {action.label}
            </Text>
          </FeelView>
        )}
      </Touchable>
    </FeelView>
  );
};

/** One side's actions behind the row, fanned from the edge with the outermost on top. Out of reach until the side is open. */
export const SwipeSide = ({ actions, open, ...rest }: SwipeSideProps) => (
  <InertView inert={!open} pointerEvents="box-none" style={[cs.fill, cs.ltr, styles.sheets]}>
    {actions.map((action, index) => (
      <SwipeSheet key={action.label} action={action} index={index} count={actions.length} open={open} {...rest} />
    ))}
  </InertView>
);

interface SpokenProps {
  actions: readonly SwipeAction[];
  onRun: (action: SwipeAction) => void;
}

/** A phone's screen reader finds the actions here, with no swipe to make. */
export const SpokenActions = ({ actions, onRun }: SpokenProps) =>
  IS_WEB ? null : (
    <View pointerEvents="box-none" style={[cs.fill, styles.spoken]}>
      {actions.map((action) => (
        <Touchable
          key={action.label}
          role="button"
          aria-label={action.label}
          minTarget={false}
          onPress={() => onRun(action)}
          style={styles.spokenAction}
        />
      ))}
    </View>
  );
