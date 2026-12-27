import type React from 'react';
import { useCallback, useMemo, useRef } from 'react';
import type { AccessibilityActionEvent, FlatList } from 'react-native';

import { KEY } from '@/core/a11y/a11y.constants';
import { useFocusVisible } from '@/core/a11y/hooks/useFocusVisible';
import { keyboardProps } from '@/core/a11y/keyboard.utils';
import { useTick } from '@/core/animation/hooks/useTick';
import { cs } from '@/core/core.styles';
import type { HostRef } from '@/core/core.types';
import { OwnScroll } from '@/core/primitives/OwnScroll';
import { View } from '@/core/primitives/View';
import { AnimatedVirtualList } from '@/core/primitives/VirtualList';
import { ThemeScope, useTheme } from '@/core/theme/ThemeProvider';
import { BandRing } from './components/BandRing';
import { WheelIndicator } from './components/WheelIndicator';
import { WheelRow } from './components/WheelRow';
import { WheelTypingInput } from './components/WheelTypingInput';
import { useTypeToSelect } from './hooks/useTypeToSelect';
import { useWheelScroll } from './hooks/useWheelScroll';
import { DEFAULT_FADE_TO, DEFAULT_ITEM_HEIGHT, DEFAULT_ROTATION_DEG, DEFAULT_VISIBLE_ITEMS, WHEEL_VARIANT } from './wheel.constants';
import { styles } from './wheel.styles';
import type { WheelPickerProps } from './wheel.types';
import { getItemHeight, getListPadding, normalizeItem, toOddCount } from './wheel.utils';

const A11Y_ACTIONS = [{ name: 'increment' }, { name: 'decrement' }];

const rowKey = (dataIndex: number) => String(dataIndex);

export const WheelPicker = <T,>(props: WheelPickerProps<T>) => {
  const {
    items: rawItems,
    value,
    defaultValue,
    onValueChange,
    onValueChanging,
    itemHeight = DEFAULT_ITEM_HEIGHT,
    visibleItems: requestedVisibleItems = DEFAULT_VISIBLE_ITEMS,
    loop = false,
    keyboardInput = true,
    variant = WHEEL_VARIANT.threeD,
    rotation = DEFAULT_ROTATION_DEG,
    fadeTo = DEFAULT_FADE_TO,
    renderItem,
    showIndicator = true,
    renderIndicator,
    textAlign = 'center',
    disabled = false,
    isEqual = Object.is,
    style,
    styles: slots,
    theme: themeProp,
    'aria-label': accessibilityLabel,
    testID,
  } = props;
  const theme = useTheme(themeProp);
  const items = useMemo(() => rawItems.map((input) => normalizeItem<T>(input)), [rawItems]);
  const visibleItems = toOddCount(requestedVisibleItems);
  const padding = ((visibleItems - 1) / 2) * itemHeight;

  const band = useTick(theme.motion.springs.snap);
  const focus = useFocusVisible();
  const wheelRef = useRef<HostRef>(null);
  const typeToSelect = useTypeToSelect(items, (logicalIndex) => wheel.scrollToLogical(logicalIndex, true));
  const wheel = useWheelScroll({
    items,
    itemHeight,
    loop,
    value,
    defaultValue,
    isEqual,
    onValueChange,
    onValueChanging,
    onDragStart: typeToSelect.stopTyping,
    onTick: band.tick,
    scrollEnabled: !disabled,
  });
  const { activeRow, listRef, move, scrollToData, scrollToLogical, toLogical, scrollY, data, initialDataIndex, scrollHandlers } = wheel;
  const { toggleTyping } = typeToSelect;

  const onRowPress = useCallback(
    (dataIndex: number) => {
      if (keyboardInput && dataIndex === activeRow.get()) toggleTyping();
      else scrollToData(dataIndex, true);
    },
    [activeRow, keyboardInput, scrollToData, toggleTyping]
  );

  const onAccessibilityAction = useCallback(
    (e: AccessibilityActionEvent) => {
      if (e.nativeEvent.actionName === 'increment') move(1);
      if (e.nativeEvent.actionName === 'decrement') move(-1);
    },
    [move]
  );

  const renderRow = useCallback(
    ({ item: dataIndex }: { item: number }) => {
      const logicalIndex = toLogical(dataIndex);
      const item = items[logicalIndex];
      if (!item) return null;
      return (
        <WheelRow
          dataIndex={dataIndex}
          logicalIndex={logicalIndex}
          item={item}
          activeRow={activeRow}
          itemHeight={itemHeight}
          visibleItems={visibleItems}
          scrollY={scrollY}
          variant={variant}
          rotation={rotation}
          fadeTo={fadeTo}
          theme={theme}
          textAlign={textAlign}
          slots={slots}
          renderItem={renderItem}
          onSelect={disabled ? undefined : onRowPress}
        />
      );
    },
    [
      activeRow,
      disabled,
      fadeTo,
      itemHeight,
      items,
      onRowPress,
      renderItem,
      rotation,
      scrollY,
      slots,
      textAlign,
      theme,
      toLogical,
      variant,
      visibleItems,
    ]
  );

  // Kept, so a tick leaves the list alone: it draws again for other items or another look.
  const list = useMemo(
    () => (
      <AnimatedVirtualList
        ref={listRef as React.Ref<FlatList<number>>}
        data={data}
        testID={testID ? `${testID}-list` : undefined}
        keyExtractor={rowKey}
        renderItem={renderRow}
        getItemLayout={(_: unknown, index: number) => ({
          length: itemHeight,
          offset: padding + itemHeight * index,
          index,
        })}
        contentContainerStyle={getListPadding(padding)}
        contentOffset={{ x: 0, y: initialDataIndex * itemHeight }}
        // iOS applies contentOffset without a scroll event, so the list would only render rows from 0.
        initialScrollIndex={Math.max(0, initialDataIndex - (visibleItems - 1) / 2)}
        showsVerticalScrollIndicator={false}
        // The wheel is the Tab stop; Chrome stops at a scroller with nothing in it to focus.
        tabIndex={-1}
        snapToInterval={itemHeight}
        decelerationRate="fast"
        scrollEnabled={!disabled}
        scrollEventThrottle={16}
        {...scrollHandlers}
        initialNumToRender={visibleItems + 4}
        windowSize={5}
        maxToRenderPerBatch={visibleItems * 2}
        removeClippedSubviews={false}
        nestedScrollEnabled
      />
    ),
    [data, disabled, initialDataIndex, itemHeight, listRef, padding, renderRow, scrollHandlers, testID, visibleItems]
  );

  return (
    <ThemeScope theme={themeProp}>
      <View
        ref={wheelRef}
        style={[styles.clip, cs.noOutline, getItemHeight(itemHeight * visibleItems), style, slots?.container]}
        onLayout={wheel.onLayout}
        onPointerEnter={(e) => activeRow.hover(!disabled && e.nativeEvent.pointerType === 'mouse')}
        onPointerLeave={() => activeRow.hover(false)}
        onFocus={focus.onFocus}
        onBlur={focus.onBlur}
        accessible
        role="slider"
        aria-label={accessibilityLabel}
        aria-valuetext={wheel.activeItem?.label}
        accessibilityActions={A11Y_ACTIONS}
        onAccessibilityAction={onAccessibilityAction}
        {...(disabled
          ? null
          : keyboardProps({
              [KEY.up]: () => move(-1),
              [KEY.down]: () => move(1),
              [KEY.home]: () => scrollToLogical(0, true),
              [KEY.pageUp]: () => move(-visibleItems),
              [KEY.pageDown]: () => move(visibleItems),
              [KEY.enter]: keyboardInput ? toggleTyping : undefined,
              [KEY.end]: () => scrollToLogical(items.length - 1, true),
            }))}
        testID={testID}
      >
        {showIndicator && (
          <WheelIndicator
            itemHeight={itemHeight}
            theme={theme}
            style={slots?.indicator}
            tickStyle={band.style}
            renderIndicator={renderIndicator}
          />
        )}
        <OwnScroll>{list}</OwnScroll>
        {/* The wheel clips what is around it, so its focus ring goes on the chosen row */}
        {focus.focusVisible && !typeToSelect.typing ? <BandRing itemHeight={itemHeight} theme={theme} /> : null}
        {typeToSelect.typing && (
          <WheelTypingInput
            wheelRef={wheelRef}
            value={typeToSelect.typed ?? ''}
            numeric={typeToSelect.numeric}
            itemHeight={itemHeight}
            theme={theme}
            aria-label={accessibilityLabel}
            onChangeText={typeToSelect.onType}
            onDone={typeToSelect.stopTyping}
          />
        )}
      </View>
    </ThemeScope>
  );
};
