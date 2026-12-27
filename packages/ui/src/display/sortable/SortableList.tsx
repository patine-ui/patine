import { type StyleProp, StyleSheet, type ViewStyle } from 'react-native';

import { DragRoot } from '@/core/animation/drag';
import { FeelView } from '@/core/animation/feel';
import { Scroll } from '@/core/primitives/Scroll';
import { View } from '@/core/primitives/View';
import { ThemeScope, useLabels, useTheme } from '@/core/theme/ThemeProvider';
import { SortableRow } from './components/SortableRow';
import { useSortable } from './hooks/useSortable';
import { SORT_ACTIVATION, SORT_VARIANT } from './sortable.constants';
import { styles, themed } from './sortable.styles';
import type { SortableListProps } from './sortable.types';
import { roomOf } from './sortable.utils';

/**
 * A list you reorder by hand: drag a row with a mouse, hold it with a finger, or take it by its SortableHandle. It gives where you
 * press it, the others make way, and the list scrolls near its edge. On the web the arrows go from row to row, Space picks one up, the
 * arrows move it, Space puts it down and Escape puts it back. Screen readers get Move up and Move down actions. Not virtualized: for
 * lists up to a few hundred rows.
 */
export const SortableList = <T,>({
  data,
  keyExtractor,
  renderItem,
  onReorder,
  variant = SORT_VARIANT.outline,
  activation = SORT_ACTIVATION.longPress,
  canDrag,
  getItemLabel,
  disabled = false,
  labels: labelsProp,
  onDragStart,
  theme: themeProp,
  scrollEnabled = true,
  style,
  contentContainerStyle,
  onScroll,
  onContentSizeChange,
  onLayout,
  ...rest
}: SortableListProps<T>) => {
  const theme = useTheme(themeProp);
  const words = useLabels();
  const labels = { ...words.sortable, ...labelsProp };
  const outline = variant === SORT_VARIANT.outline;
  const sheet = themed(theme);
  const content = StyleSheet.flatten([outline && sheet.inside, contentContainerStyle] as StyleProp<ViewStyle>);
  const sortable = useSortable({ data, keyExtractor, onReorder, onDragStart, canDrag, disabled, theme, labels, room: roomOf(content) });
  return (
    <ThemeScope theme={themeProp}>
      <View ref={sortable.rootRef} style={[outline && sheet.frame, style]} {...sortable.pointerProps}>
        <DragRoot style={styles.root}>
          <Scroll
            ref={sortable.scrollRef}
            role="list"
            scrollEnabled={scrollEnabled && !sortable.active}
            scrollEventThrottle={16}
            {...rest}
            style={sortable.fits ? styles.whole : outline && sheet.window}
            contentContainerStyle={content}
            onScroll={(e) => {
              sortable.onScroll(e.nativeEvent.contentOffset.y);
              onScroll?.(e);
            }}
            onContentSizeChange={(width, height) => {
              sortable.onRoom({ content: height });
              onContentSizeChange?.(width, height);
            }}
            onLayout={(e) => {
              sortable.onRoom({ viewport: e.nativeEvent.layout.height });
              onLayout?.(e);
            }}
          >
            <FeelView pointerEvents="none" aria-hidden style={[styles.slot, outline && sheet.slotInside, sheet.slot, sortable.slotStyle]} />
            {data.map((item, index) => {
              const key = sortable.keys[index] as string;
              const active = sortable.active === key;
              const grabbed = sortable.grabbed === key;
              return (
                <SortableRow
                  key={key}
                  id={key}
                  index={index}
                  count={data.length}
                  carry={sortable.carry}
                  free={!sortable.locked[index]}
                  active={active}
                  grabbed={grabbed}
                  outline={outline}
                  label={getItemLabel?.(item)}
                  labels={labels}
                  whole={activation === SORT_ACTIVATION.longPress}
                  theme={theme}
                  keyboard={sortable.keyboard}
                >
                  {renderItem({ item, index, isActive: active || grabbed })}
                </SortableRow>
              );
            })}
          </Scroll>
        </DragRoot>
      </View>
    </ThemeScope>
  );
};
