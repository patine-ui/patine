import { FeelView } from './feel';
import type { HingeViewProps } from './hinge.types';

/** Draws what `useHinge` lifts. Not moving yet: the cover is shut, so what is under it is not drawn and nobody can press it. */
export const HingeView = ({ cover, style }: HingeViewProps) => <FeelView style={style}>{cover}</FeelView>;
