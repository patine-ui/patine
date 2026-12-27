import { memo } from 'react';

import { View } from '@/core/primitives/View';
import { styles } from '@/inputs/signature/signature.styles';
import type { InkLine, SignatureStroke } from '@/inputs/signature/signature.types';
import { getSegmentStyle, inkLines, segmentBox } from '@/inputs/signature/signature.utils';

interface Props {
  stroke: SignatureStroke;
  color: string;
  width: number;
}

/** One stroke as short rounded bars along its curve: no SVG or canvas needed. Memoized, so finished strokes don't redraw. */
export const Stroke = memo(({ stroke, color, width }: Props) => (
  <>
    {inkLines(stroke, width).map(({ from, to, width: thick }, i) => (
      // biome-ignore lint/suspicious/noArrayIndexKey: a stroke's bars only grow at the end.
      <Bar key={i} x1={from.x} y1={from.y} x2={to.x} y2={to.y} width={thick} color={color} />
    ))}
  </>
));

interface BarProps extends Pick<InkLine, 'width'> {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
}

/** Memoized by its numbers, so while a stroke is being drawn only its last bars are. */
const Bar = memo(({ x1, y1, x2, y2, width, color }: BarProps) => (
  <View style={[styles.segment, getSegmentStyle(segmentBox(x1, y1, x2, y2, width), color)]} />
));
