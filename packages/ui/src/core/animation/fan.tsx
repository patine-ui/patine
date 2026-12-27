import { useLayoutEffect, useRef } from 'react';
import { type HostInstance, StyleSheet } from 'react-native';

import { DragArea } from './drag';
import type { FanItemProps, FanViewProps } from './fan.types';
import { FeelView } from './feel';
import { useDragClick } from './hooks/useDragClick';
import { useFanItem } from './hooks/useFan';

const styles = StyleSheet.create({
  item: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
});

/** Holds the items `useFan` turns about one pivot, and takes the finger that fans them or pulls one free. */
export const FanView = ({ fan, style, children }: FanViewProps) => {
  const node = useRef<HostInstance>(null);
  const click = useDragClick(node, true);
  const { click: slot } = fan;
  useLayoutEffect(() => {
    slot.current = click;
  }, [slot, click]);
  return (
    // Shut, a finger going up or down still scrolls the page.
    <DragArea gesture={fan.gesture} touchAction={fan.layout.open ? 'none' : 'pan-y'}>
      <FeelView ref={node} pointerEvents="box-none" style={style}>
        {children}
      </FeelView>
    </DragArea>
  );
};

// `box-none` is a prop here, not a style: an animated view on the web writes its style inline, where the browser drops it.
/** One item of a `FanView`. */
export const FanItem = ({ fan, index, children }: FanItemProps) => (
  <FeelView pointerEvents="box-none" style={[styles.item, useFanItem(fan, index)]}>
    {children}
  </FeelView>
);
