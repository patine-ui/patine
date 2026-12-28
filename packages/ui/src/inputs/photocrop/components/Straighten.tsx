import { adjustableProps } from '@/core/a11y/adjustable.utils';
import { useFocusRing } from '@/core/a11y/hooks/useFocusRing';
import { DragArea, DragRoot } from '@/core/animation/drag';
import { cs } from '@/core/core.styles';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { useTheme } from '@/core/theme/ThemeProvider';
import { GRAB_SURFACE } from '@/core/utils/cursor.utils';
import { useStraighten } from '@/inputs/photocrop/hooks/useStraighten';
import { CROP_LOOK } from '@/inputs/photocrop/photocrop.constants';
import { styles, themed, tickAt } from '@/inputs/photocrop/photocrop.styles';
import type { PhotoCropLabels } from '@/inputs/photocrop/photocrop.types';

const TICKS = Array.from({ length: CROP_LOOK.turn * 2 + 1 }, (_, i) => i - CROP_LOOK.turn);

export interface StraightenProps {
  value: number;
  labels: PhotoCropLabels;
  onTurn: (degrees: number) => void;
  /** While a finger holds the ruler */
  onHold: (held: boolean) => void;
  testID?: string;
}

/** A ruler under a needle: the picture turns with it, a degree a tick. */
export const Straighten = ({ value, labels, onTurn, onHold, testID }: StraightenProps) => {
  const theme = useTheme();
  const paint = themed(theme);
  const ring = useFocusRing(theme);
  const drag = useStraighten(value, onTurn, onHold);
  return (
    <View style={styles.ruler}>
      <View style={styles.between}>
        <Text size="sm" color="textSecondary">
          {labels.straighten}
        </Text>
        <Text size="sm" weight="semibold">
          {labels.degrees(value)}
        </Text>
      </View>
      <DragRoot>
        <DragArea gesture={drag.gesture}>
          <View
            {...adjustableProps({
              label: labels.straighten,
              valueText: labels.degrees(value),
              now: value,
              min: -CROP_LOOK.turn,
              max: CROP_LOOK.turn,
              onStep: drag.step,
              onMin: drag.min,
              onMax: drag.max,
            })}
            focusable
            tabIndex={0}
            collapsable={false}
            {...GRAB_SURFACE}
            {...ring.handlers}
            style={[styles.ticks, cs.ltr, GRAB_SURFACE.style, ring.style]}
            testID={testID}
          >
            {TICKS.map((degree) => {
              const offset = (degree - value) * CROP_LOOK.degree;
              const lit = value !== 0 && degree >= Math.min(0, value) && degree <= Math.max(0, value);
              const fade = lit ? 1 : Math.max(0.15, 1 - Math.abs(degree - value) / CROP_LOOK.turn);
              return (
                <View
                  key={degree}
                  style={[styles.tick, degree % 5 === 0 && styles.long, lit ? paint.lit : paint.unlit, tickAt(offset, fade)]}
                />
              );
            })}
            <View style={[styles.needle, paint.lit]} />
          </View>
        </DragArea>
      </DragRoot>
    </View>
  );
};
