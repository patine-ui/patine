import { StyleSheet } from 'react-native';

import { InertView } from '@/core/primitives/InertView';
import { View } from '@/core/primitives/View';
import { DragArea } from './drag';
import { FeelView } from './feel';
import type { HingeViewProps } from './hinge.types';
import { useReducedMotion } from './hooks/useReducedMotion';

/**
 * Draws what `useHinge` lifts: a cover over anything. What is under is out of reach, of a finger, the keyboard and a screen reader alike,
 * until the cover is up. Goes inside a `GestureHandlerRootView`.
 */
export const HingeView = ({ hinge, cover, style, shadeStyle, castStyle, children }: HingeViewProps) => {
  // With reduce motion an open cover has faded out: unseen, it takes no touch from what is behind it.
  const gone = useReducedMotion() && hinge.reachable;
  const pinned = hinge.edge === 'top' ? styles.top : styles.bottom;
  return (
    <View style={style}>
      <InertView inert={!hinge.reachable}>{children}</InertView>
      <FeelView style={[styles.over, styles.unfelt, pinned, castStyle, hinge.castStyle]} />
      {/* Flat, and the cover alone in it: iOS sorts what leans in depth against its neighbours, and cuts it with them. */}
      <View collapsable={false} pointerEvents={gone ? 'none' : 'box-none'} style={styles.over}>
        <DragArea gesture={hinge.gesture}>
          <FeelView ref={hinge.coverRef} collapsable={false} style={[styles.over, pinned, hinge.coverStyle]}>
            {cover}
            <FeelView style={[styles.over, styles.unfelt, shadeStyle, hinge.shadeStyle]} />
          </FeelView>
        </DragArea>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  over: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  unfelt: { pointerEvents: 'none' },
  top: { transformOrigin: 'center top' },
  bottom: { transformOrigin: 'center bottom' },
});
