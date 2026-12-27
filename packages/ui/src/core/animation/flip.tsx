import { memo, type ReactNode, useState } from 'react';

import { FeelView } from './feel';
import { flipBoxes, hinges, styles } from './flip.styles';
import type { Flip, FlipPart, FlipViewProps } from './flip.types';
import { useFaceFade, useFlipHalf } from './hooks/useFlip';
import { useReducedMotion } from './hooks/useReducedMotion';

type FaceProps = Pick<FlipViewProps, 'height' | 'renderFace' | 'faceStyle'> & {
  index: number;
  /** Past the first and the last face there is only the board */
  blank: boolean;
};

const Face = ({
  index,
  blank,
  height,
  renderFace,
  faceStyle,
  part = 'top',
  children,
}: FaceProps & { part?: FlipPart; children?: ReactNode }) => (
  <FeelView style={[flipBoxes(height).face[part], faceStyle]}>
    {blank ? null : renderFace(index)}
    {children}
  </FeelView>
);

type HalfProps = FaceProps & Pick<Flip, 'at'> & Pick<FlipViewProps, 'lean' | 'shadeStyle'> & { part: FlipPart };

/** Half of a face: the whole of it is drawn, in a box half as tall, so the two halves always line up. */
const Half = memo(({ at, lean, part, height, shadeStyle, ...face }: HalfProps) => {
  const { turn, shade } = useFlipHalf(at, face.index, part, lean);
  return (
    // Alone in a flat box: iOS sorts siblings that turn by their depth, and cuts them where they meet.
    <FeelView collapsable={false} style={flipBoxes(height).place[part]}>
      <FeelView style={[styles.half, hinges[part], turn]}>
        <Face {...face} height={height} part={part}>
          <FeelView style={[styles.shade, shadeStyle, shade]} />
        </Face>
      </FeelView>
    </FeelView>
  );
});

const StillFace = ({ fades, ...face }: FaceProps & { fades: boolean }) => (
  <FeelView style={[flipBoxes(face.height).whole, useFaceFade(fades)]}>
    <Face {...face} />
  </FeelView>
);

/** With reduced motion the next face comes over the last, whole. */
const StillFaces = ({ index, count, ...face }: Omit<FaceProps, 'blank'> & Pick<Flip, 'count'>) => {
  // Kept by when they came, not by which they are: going back to the last face, it comes over this one as any other.
  const [pile, setPile] = useState([{ turn: 0, index }]);
  const top = pile[pile.length - 1];
  if (top && top.index !== index) setPile([top, { turn: top.turn + 1, index }]);
  return pile.map((each) => (
    <StillFace key={each.turn} {...face} index={each.index} blank={each.index < 0 || each.index >= count} fades={each.turn > 0} />
  ));
};

/**
 * Draws what `useFlip` turns: two faces, each in two halves. It is a picture: the gesture goes on a view around it, and so do its role
 * and its name, as every face is here twice and a screen reader is told of none.
 */
export const FlipView = ({ flip, height, renderFace, lean, style, faceStyle, shadeStyle }: FlipViewProps) => {
  const { at, lower, count, node } = flip;
  const still = useReducedMotion();
  const boxes = flipBoxes(height);
  const face = { height, renderFace, faceStyle };
  const half = (index: number, part: FlipPart) => (
    <Half
      key={`${part}${index}`}
      {...face}
      index={index}
      blank={index < 0 || index >= count}
      at={at}
      lean={lean}
      part={part}
      shadeStyle={shadeStyle}
    />
  );
  return (
    <FeelView ref={node} aria-hidden importantForAccessibility="no-hide-descendants" style={[styles.picture, boxes.root, style]}>
      {still ? (
        <StillFaces {...face} index={lower} count={count} />
      ) : (
        <>
          {/* What shows for a frame, when a fast finger is ahead of the next face. */}
          <FeelView style={[boxes.whole, faceStyle]} />
          {/* Top halves lie with the earlier face over the later, bottom halves the other way round. */}
          {half(lower + 1, 'top')}
          {half(lower, 'top')}
          {half(lower, 'bottom')}
          {half(lower + 1, 'bottom')}
        </>
      )}
    </FeelView>
  );
};
