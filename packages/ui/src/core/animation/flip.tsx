import { FeelView } from './feel';
import type { FlipViewProps } from './flip.types';

/** Draws what `useFlip` turns. Not moving yet: the face it rests on, still. */
export const FlipView = ({ flip, renderFace, style, faceStyle }: FlipViewProps) => (
  <FeelView style={style}>
    <FeelView style={faceStyle}>{renderFace(flip.lower)}</FeelView>
  </FeelView>
);
