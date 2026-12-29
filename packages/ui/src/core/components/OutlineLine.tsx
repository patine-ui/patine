import { FeelView } from '@/core/animation/feel';
import { type Outline, useOutlineCorner, useOutlineSide } from '@/core/animation/hooks/useOutline';
import { cs } from '@/core/core.styles';
import { View } from '@/core/primitives/View';
import { outlineArcInk, outlineSideInk, styles } from './components.styles';

interface PartProps {
  outline: Outline;
  part: number;
  stroke: number;
  color: string;
}

const Side = ({ outline, part, stroke, color }: PartProps) => (
  <FeelView style={[styles.outlinePart, outlineSideInk(color), useOutlineSide(outline, part, stroke)]} />
);

const Corner = ({ outline, part, stroke, color }: PartProps) => {
  const { corner, arc } = useOutlineCorner(outline, part);
  return (
    <FeelView style={[styles.outlinePart, cs.clip, corner]}>
      <FeelView style={[styles.outlinePart, outlineArcInk(stroke, color), arc]} />
    </FeelView>
  );
};

/** The line from `useOutline`, drawn with views inside the box it runs round: four sides that grow and four corners that turn into place. */
export const OutlineLine = ({ outline, stroke, color }: Omit<PartProps, 'part'>) => (
  <View aria-hidden pointerEvents="none" style={[cs.fill, cs.ltr]}>
    {[0, 1, 2, 3, 4, 5, 6, 7].map((part) =>
      part % 2 ? (
        <Corner key={part} outline={outline} part={part} stroke={stroke} color={color} />
      ) : (
        <Side key={part} outline={outline} part={part} stroke={stroke} color={color} />
      )
    )}
  </View>
);
