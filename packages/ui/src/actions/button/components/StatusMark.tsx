import type { MARK_STROKES } from '@/actions/button/button.constants';
import { styles } from '@/actions/button/button.styles';
import { useDrawnStrokes } from '@/actions/button/hooks/useDrawnStrokes';
import { AnimatedView, View } from '@/core/primitives/View';

/** The check or the cross, drawn stroke by stroke with views: the same mark in every font and on every platform. */
export const StatusMark = ({ mark, on, color }: { mark: keyof typeof MARK_STROKES; on: boolean; color: string }) => (
  <View style={styles.mark}>
    {useDrawnStrokes(mark, on, color).map(({ key, style }) => (
      <AnimatedView key={key} style={style} />
    ))}
  </View>
);
