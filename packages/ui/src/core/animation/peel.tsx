import { useMemo } from 'react';

import { InertView } from '@/core/primitives/InertView';
import { Pressable, View } from '@/core/primitives/View';
import { GRAB_SURFACE } from '@/core/utils/cursor.utils';
import { DragArea } from './drag';
import { FeelView } from './feel';
import { cornersOf, layersOf, styles } from './peel.styles';
import type { PeelViewProps } from './peel.types';

/**
 * Draws what `usePeel` folds, with nothing but views. One clipping box is turned to the fold with its edge on it, and holds the front,
 * turned back so that it stands still, and the back of the sheet, mirrored in that edge. What is under lies still below them.
 */
export const PeelView = ({ peel, front, behind, back, handle, shade, radius = 0, style }: PeelViewProps) => {
  const { sheet, clipStyle, frontStyle, flapStyle } = peel;
  const layers = useMemo(() => layersOf(sheet), [sheet]);
  const corners = useMemo(() => cornersOf(radius), [radius]);
  const measured = sheet.width > 0;
  const live = measured && !sheet.disabled;
  return (
    <View ref={peel.root} style={style}>
      <FeelView
        pointerEvents={sheet.open ? 'box-none' : 'none'}
        style={[layers.band, styles.cut, !sheet.still && corners, sheet.still && styles.above, peel.underStyle]}
      >
        <InertView inert={!sheet.open} style={[layers.under, styles.cut, corners]}>
          {behind}
        </InertView>
      </FeelView>
      <View pointerEvents="box-none" style={layers.window}>
        <FeelView pointerEvents="box-none" style={[layers.clip, clipStyle]}>
          <FeelView style={[styles.cut, corners, frontStyle]}>{front}</FeelView>
          {measured ? (
            <FeelView aria-hidden pointerEvents="none" style={[layers.inClip, styles.cut, corners, flapStyle]}>
              {back}
            </FeelView>
          ) : null}
        </FeelView>
        {measured && shade ? (
          <View aria-hidden pointerEvents="none" style={layers.over}>
            {shade}
          </View>
        ) : null}
        {live && sheet.open && !sheet.still ? (
          <FeelView pointerEvents="box-none" style={[layers.clipOver, clipStyle]}>
            <DragArea gesture={peel.flapGesture}>
              <FeelView collapsable={false} style={[layers.inClip, styles.cut, corners, flapStyle]}>
                <Pressable
                  aria-hidden
                  focusable={false}
                  tabIndex={-1}
                  onPress={peel.toggle}
                  {...GRAB_SURFACE}
                  style={[styles.fill, GRAB_SURFACE.style]}
                />
              </FeelView>
            </DragArea>
          </FeelView>
        ) : null}
      </View>
      {live ? (
        <DragArea gesture={peel.gesture}>
          <FeelView collapsable={false} {...GRAB_SURFACE} style={[styles.grab, layers.grab, GRAB_SURFACE.style, peel.grabStyle]}>
            {handle}
          </FeelView>
        </DragArea>
      ) : null}
    </View>
  );
};
