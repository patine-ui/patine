import { useRef } from 'react';
import type { LayoutChangeEvent } from 'react-native';

import { DragArea, DragRoot } from '@/core/animation/drag';
import { FeelView } from '@/core/animation/feel';
import { cs } from '@/core/core.styles';
import { Scroll } from '@/core/primitives/Scroll';
import { View } from '@/core/primitives/View';
import { useTabs } from './TabsContext';
import { TABS_VARIANT } from './tabs.constants';
import { styles, themed } from './tabs.styles';
import type { TabsListProps } from './tabs.types';

/** The row of tabs. It scrolls sideways when the tabs don't fit; vertical tabs stack in a column. */
export const TabsList = ({ style, children, ...rest }: TabsListProps) => {
  const { theme, variant, vertical, indicator, draggable, setFits } = useTabs();
  const size = useRef({ shown: 0, all: 0 }).current;
  const measure = (next: Partial<typeof size>) => {
    Object.assign(size, next);
    setFits(size.shown > 0 && size.all <= size.shown + 1);
  };
  const sheet = themed(theme);
  const pills = variant === TABS_VARIANT.pills;
  const frame = pills ? [styles.track, sheet.track] : vertical ? sheet.lineDown : sheet.lineAcross;
  const content = [pills && styles.trackContent, !vertical && styles.fill];
  const bar = pills ? (
    <FeelView style={[styles.pill, vertical ? styles.pillVertical : styles.pillHorizontal, sheet.pill, indicator.style]} />
  ) : (
    <FeelView
      style={[
        styles.underline,
        vertical ? [styles.underlineVertical, sheet.underlineDown] : [styles.underlineHorizontal, sheet.underlineAcross],
        sheet.underline,
        indicator.style,
      ]}
    />
  );
  const items = (
    <>
      {indicator.placed ? bar : null}
      {children}
    </>
  );

  if (vertical) {
    return (
      <View role="tablist" aria-orientation="vertical" style={[frame, content, style]} {...rest}>
        {items}
      </View>
    );
  }
  return (
    <Scroll
      horizontal
      showsHorizontalScrollIndicator={false}
      role="tablist"
      aria-orientation="horizontal"
      style={[styles.list, frame, style]}
      contentContainerStyle={cs.grow}
      {...rest}
      onLayout={(e: LayoutChangeEvent) => {
        measure({ shown: e.nativeEvent.layout.width });
        rest.onLayout?.(e);
      }}
      onContentSizeChange={(all: number) => measure({ all })}
    >
      {/* Inside the scroll view, so the row keeps the size and place its own style gives it. */}
      <DragRoot style={cs.grow}>
        <DragArea gesture={indicator.drag.gesture} touchAction={draggable ? 'pan-y' : 'auto'}>
          <View ref={indicator.drag.node} style={[styles.listContent, content]}>
            {items}
          </View>
        </DragArea>
      </DragRoot>
    </Scroll>
  );
};
