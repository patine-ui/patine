import { useRovingGroup } from '@/core/a11y/hooks/useRovingFocus';
import { FeelView } from '@/core/animation';
import { Scroll } from '@/core/primitives/Scroll';
import { View } from '@/core/primitives/View';
import { ThemeScope, useComponentTheme, useDirection } from '@/core/theme/ThemeProvider';
import { ListItem } from './components/ListItem';
import { ScrollArrow } from './components/ScrollArrow';
import { useChoiceList } from './hooks/useChoiceList';
import { useChoiceSelection } from './hooks/useChoiceSelection';
import { useSegmentThumb } from './hooks/useSegmentThumb';
import { ARROW_POSITION, CHOICE_ICON_POSITION, CHOICE_VARIANT, LIST_DESIGN, SCROLL_ARROW_SIDES } from './segmented.constants';
import { styles, themed } from './segmented.styles';
import type { ChoiceListAnyProps } from './segmented.types';

/**
 * A row of choices that scrolls sideways, one selected (radios) or with `type: 'multiple'` any number (checkboxes). One Tab
 * stop: arrow keys move inside it, and select when there's one choice. Pressing
 * an item at the edge scrolls the next one into view, so the user sees there's more.
 */
export const ChoiceList = <T,>({
  items,
  type,
  value,
  defaultValue,
  onValueChange,
  isEqual,
  variant = CHOICE_VARIANT.segmented,
  iconPosition = CHOICE_ICON_POSITION.left,
  showArrows = false,
  arrowPosition = ARROW_POSITION.outside,
  renderArrow,
  renderItem,
  'aria-label': accessibilityLabel,
  style,
  styles: slots,
  theme: themeProp,
  design,
  testID,
}: ChoiceListAnyProps<T>) => {
  const { theme, themeOverride } = useComponentTheme(themeProp, design);
  const sheet = themed(theme);
  const selection = useChoiceSelection<T>({ items, type, value, defaultValue, onValueChange, isEqual });
  const list = useChoiceList<T>((_, item) => selection.select(item), theme.spacing.lg);
  const roving = useRovingGroup(items[selection.selectedIndex]?.label, (label) => {
    const index = items.findIndex((item) => item.label === label);
    const item = items[index];
    if (item && !selection.multiple) list.press(item, index);
  });
  const thumb = useSegmentThumb(selection.selectedIndex, theme);
  const rtl = useDirection() === 'rtl';
  const segmented = variant === CHOICE_VARIANT.segmented;
  const { outlined } = LIST_DESIGN[theme.design];
  const overlay = arrowPosition === ARROW_POSITION.overlay;
  const scroller = (
    <Scroll
      ref={list.scrollRef}
      horizontal
      showsHorizontalScrollIndicator={false}
      onLayout={list.onLayout}
      onContentSizeChange={list.onContentSizeChange}
      onScroll={list.onScroll}
      scrollEventThrottle={16}
      role={selection.multiple ? 'group' : 'radiogroup'}
      aria-label={accessibilityLabel}
      style={[
        styles.list,
        segmented && [styles.track, outlined && styles.outlinedTrack, sheet.track],
        !showArrows && style,
        showArrows && !overlay && styles.arrowFrameList,
        slots?.container,
      ]}
      contentContainerStyle={[
        styles.content,
        segmented ? (outlined ? styles.outlinedContent : styles.trackContent) : sheet.chips,
        slots?.content,
      ]}
      testID={testID}
    >
      {segmented && !outlined && thumb.placed ? <FeelView style={[styles.thumb, sheet.thumb, slots?.thumb, thumb.style]} /> : null}
      {items.map((item, index) => (
        <ListItem
          key={item.label}
          item={item}
          roving={roving}
          selected={selection.isSelected(item, index)}
          multiple={selection.multiple}
          divided={index > 0}
          variant={variant}
          iconPosition={iconPosition}
          renderItem={renderItem}
          onPress={() => list.press(item, index)}
          onLayout={(layout) => {
            list.onItemLayout(index, layout);
            thumb.onItemLayout(index, layout);
          }}
          onHover={(over) => thumb.onItemHover(index, over)}
          theme={theme}
          slots={slots}
          testID={testID ? `${testID}-item-${index}` : undefined}
        />
      ))}
    </Scroll>
  );
  if (!showArrows) return <ThemeScope theme={themeOverride}>{scroller}</ThemeScope>;
  // Beside the list, both arrows show while it overflows, so it doesn't change width as it scrolls. Overlaid, only where items hide.
  const overflows = list.hidden.left || list.hidden.right;
  const [left, right] = SCROLL_ARROW_SIDES.map((side) =>
    (overlay ? list.hidden[side] : overflows) ? (
      <ScrollArrow
        key={side}
        side={side}
        disabled={!list.hidden[side]}
        overlay={overlay}
        renderArrow={renderArrow}
        onPress={() => list.scrollPage(side, overlay)}
        theme={theme}
        slots={slots}
        testID={testID ? `${testID}-arrow-${side}` : undefined}
      />
    ) : null
  );
  // The arrows need a frame around the scroll view; `style` lays out that frame.
  return (
    <ThemeScope theme={themeOverride}>
      {overlay ? (
        <View style={style}>
          {scroller}
          {left}
          {right}
        </View>
      ) : (
        <View style={[styles.arrowFrame, sheet.arrowFrame, style]}>
          {rtl ? right : left}
          {scroller}
          {rtl ? left : right}
        </View>
      )}
    </ThemeScope>
  );
};
