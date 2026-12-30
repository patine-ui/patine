import { useRovingGroup } from '@/core/a11y/hooks/useRovingFocus';
import { DragArea, DragRoot } from '@/core/animation/drag';
import { FeelView } from '@/core/animation/feel';
import { IS_WEB } from '@/core/core.constants';
import { cs } from '@/core/core.styles';
import { useMarker } from '@/core/hooks/useMarker';
import { FormValue } from '@/core/primitives/FormValue';
import { Scroll } from '@/core/primitives/Scroll';
import { View } from '@/core/primitives/View';
import { ThemeScope, useDirection, useTheme } from '@/core/theme/ThemeProvider';
import { ListItem } from './components/ListItem';
import { ScrollArrow } from './components/ScrollArrow';
import { useChoiceList } from './hooks/useChoiceList';
import { useChoiceSelection } from './hooks/useChoiceSelection';
import { ARROW_POSITION, CHOICE_ICON_POSITION, CHOICE_VARIANT, SCROLL_ARROW_SIDES } from './segmented.constants';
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
  testID,
  name,
  required,
}: ChoiceListAnyProps<T>) => {
  const theme = useTheme(themeProp);
  const sheet = themed(theme);
  const selection = useChoiceSelection<T>({ items, type, value, defaultValue, onValueChange, isEqual });
  const list = useChoiceList<T>((_, item) => selection.select(item), theme.spacing.lg);
  const roving = useRovingGroup(items[selection.selectedIndex]?.label, (label) => {
    const index = items.findIndex((item) => item.label === label);
    const item = items[index];
    if (item && !selection.multiple) list.press(item, index);
  });
  const rtl = useDirection() === 'rtl';
  const segmented = variant === CHOICE_VARIANT.segmented;
  const chosen = items[selection.selectedIndex]?.label;
  const draggable = segmented && !selection.multiple && !list.hidden.left && !list.hidden.right;
  const itemNamed = (label: string) => items.find((item) => item.label === label);
  const thumb = useMarker(chosen, false, theme, {
    onPick: draggable
      ? (label) => {
          const item = itemNamed(label);
          if (item) selection.select(item);
        }
      : undefined,
    isDisabled: (label) => !!itemNamed(label)?.disabled,
  });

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
      {...(IS_WEB && required && !selection.multiple ? { 'aria-required': true } : null)}
      aria-label={accessibilityLabel}
      style={[
        styles.list,
        segmented ? [styles.track, sheet.track] : cs.riseRow,
        !showArrows && style,
        showArrows && !overlay && styles.arrowFrameList,
        slots?.container,
      ]}
      contentContainerStyle={[cs.grow, !segmented && cs.riseRoom]}
      testID={testID}
    >
      {/* Inside the scroll view, so the list keeps the size and place its own style gives it. */}
      <DragRoot style={cs.grow}>
        <DragArea gesture={thumb.drag.gesture} touchAction={draggable ? 'pan-y' : 'auto'}>
          <View ref={thumb.drag.node} style={[styles.content, segmented ? styles.trackContent : sheet.chips, slots?.content]}>
            {segmented && thumb.placed ? <FeelView style={[styles.thumb, sheet.thumb, slots?.thumb, thumb.style]} /> : null}
            {items.map((item, index) => (
              <ListItem
                key={item.label}
                item={item}
                roving={roving}
                selected={selection.isSelected(item, index)}
                multiple={selection.multiple}
                variant={variant}
                iconPosition={iconPosition}
                renderItem={renderItem}
                onPress={() => list.press(item, index)}
                lit={segmented && !selection.multiple ? (thumb.near ?? chosen) === item.label : selection.isSelected(item, index)}
                grab={draggable && item.label === chosen}
                onLayout={(layout) => {
                  if (layout) list.onItemLayout(index, layout);
                  thumb.onItemLayout(item.label, layout);
                }}
                onHover={(over) => thumb.onItemHover(item.label, over)}
                theme={theme}
                slots={slots}
                testID={testID ? `${testID}-item-${index}` : undefined}
              />
            ))}
          </View>
        </DragArea>
      </DragRoot>
    </Scroll>
  );
  const form = <FormValue name={name} required={required} {...selection.form} />;
  if (!showArrows)
    return (
      <ThemeScope theme={themeProp}>
        {scroller}
        {form}
      </ThemeScope>
    );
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
    <ThemeScope theme={themeProp}>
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
      {form}
    </ThemeScope>
  );
};
