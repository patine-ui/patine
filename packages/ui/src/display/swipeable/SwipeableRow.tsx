import { StyleSheet } from 'react-native';

import { useFocusVisible } from '@/core/a11y/hooks/useFocusVisible';
import { DragArea, DragRoot } from '@/core/animation/drag';
import { FeelView } from '@/core/animation/feel';
import { RowGround, RowRing } from '@/core/components/RowLayers';
import { softRow } from '@/core/components/softRow.styles';
import { IS_WEB } from '@/core/core.constants';
import { cs } from '@/core/core.styles';
import { Touchable } from '@/core/primitives/Touchable';
import { Pressable, View } from '@/core/primitives/View';
import { ThemeScope, useTheme } from '@/core/theme/ThemeProvider';
import { ALONE, GROUNDED, ListRowContext } from '@/display/list/ListRowContext';
import { LIST_LOOK } from '@/display/list/list.constants';
import { SpokenActions, SwipeBar, SwipeChips, SwipeSide } from './components/SwipeSide';
import { useRowLine } from './hooks/useRowLine';
import { useSwipeable } from './hooks/useSwipeable';
import { styles, themed } from './swipeable.styles';
import type { SwipeableRowProps } from './swipeable.types';
import { cornerOf } from './swipeable.utils';

/**
 * A row you swipe to reveal actions, as in Mail: trailing ones from the right, leading ones from the left, and with `fullSwipe` a long
 * swipe runs the outermost. A bar at its side says that it opens; under a mouse the row draws back from it, and a click there opens it
 * too. Opening one row closes the others; tapping an open row closes it. Wrap a ListItem in it, inside a List. On the web, focus it and
 * press the left or right arrow to reach the actions, Escape to close.
 */
export const SwipeableRow = ({
  children,
  leadingActions,
  trailingActions,
  fullSwipe,
  backgroundColor,
  disabled,
  quiet = false,
  onOpenChange,
  theme: themeProp,
  style,
  testID,
}: SwipeableRowProps) => {
  const theme = useTheme(themeProp);
  const swipe = useSwipeable({ leadingActions, trailingActions, fullSwipe, disabled, quiet, onOpenChange, theme });
  const { row, open, tab, rtl } = swipe;
  const focus = useFocusVisible();
  const line = useRowLine(row.loose, theme.motion.springs.snap, row.still);
  const sheet = themed(theme);
  const soft = softRow(theme);
  // The row's fill and corners may be the app's own.
  const front = { backgroundColor: backgroundColor ?? theme.colors[LIST_LOOK.fill] };
  const corner = cornerOf(StyleSheet.flatten(style));
  const sides = disabled ? [] : swipe.sides.filter(({ actions }) => actions.length > 0);
  return (
    <ThemeScope theme={themeProp}>
      <DragRoot
        style={[line.inList && sheet.inList, line.inList && line.first && sheet.first, line.inList && line.last && sheet.last, style]}
      >
        <DragArea gesture={row.gesture} touchAction="pan-y">
          <View
            ref={swipe.rootRef}
            style={[styles.clip, soft.corner, corner]}
            onLayout={({ nativeEvent: { layout } }) => row.onSize({ width: layout.width, height: layout.height })}
            testID={testID}
            {...swipe.rootProps}
          >
            {sides.map(({ way, actions }) => (
              <SwipeChips key={way} row={row} way={way} start={way > 0 !== rtl} theme={theme} actions={actions} />
            ))}
            {disabled || open ? null : (
              <SpokenActions actions={[...(leadingActions ?? []), ...(trailingActions ?? [])]} onRun={swipe.run} />
            )}
            {sides.map(({ way, actions }) => (
              <SwipeSide
                key={way}
                row={row}
                way={way}
                actions={actions}
                open={open === way}
                theme={theme}
                corner={corner}
                onRun={swipe.run}
                onKeyDown={swipe.onActionKey}
                join={swipe.join}
              />
            ))}
            <FeelView
              ref={swipe.frontRef}
              style={[styles.front, soft.corner, corner, front, cs.noOutline, sides.length > 0 && IS_WEB && cs.grab, row.frontStyle]}
              {...swipe.frontProps}
              onFocus={focus.onFocus}
              onBlur={focus.onBlur}
              testID={testID ? `${testID}-content` : undefined}
            >
              {sides.length && !quiet ? <RowGround theme={theme} corner={corner} hover={row.hover} held={row.held} /> : null}
              <FeelView pointerEvents="none" style={[cs.fill, soft.face, corner, backgroundColor ? sheet.edge : null, row.faceStyle]} />
              <ListRowContext.Provider value={sides.length ? GROUNDED : ALONE}>{children}</ListRowContext.Provider>
              {quiet ? null : sides.map(({ way }) => <SwipeBar key={way} row={row} way={way} start={way > 0 !== rtl} theme={theme} />)}
              {focus.focusVisible ? <RowRing theme={theme} corner={corner} /> : null}
              {open ? (
                <Pressable
                  accessible={false}
                  tabIndex={-1}
                  onPress={swipe.close}
                  style={cs.fill}
                  testID={testID ? `${testID}-close` : undefined}
                />
              ) : null}
            </FeelView>
            {sides.map(({ way, actions }) =>
              IS_WEB && !open ? (
                // Always there for a screen reader, and for a mouse once it's close enough; a finger's tap goes to the row.
                <Touchable
                  key={way}
                  role="button"
                  aria-label={actions.map(({ label }) => label).join(', ')}
                  tabIndex={-1}
                  hover={false}
                  ripple={false}
                  pressFeel={false}
                  pointerEvents={tab === way ? 'auto' : 'none'}
                  onPress={() => swipe.reveal(way)}
                  style={[styles.tab, way > 0 !== rtl ? styles.tabStart : styles.tabEnd]}
                />
              ) : null
            )}
          </View>
        </DragArea>
        {line.first ? null : <FeelView pointerEvents="none" style={[soft.line, sheet.line, line.lineStyle]} />}
      </DragRoot>
    </ThemeScope>
  );
};
