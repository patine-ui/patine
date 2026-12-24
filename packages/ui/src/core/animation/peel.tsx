import { FeelView } from './feel';
import type { PeelViewProps } from './peel.types';

/** Draws what `usePeel` folds. Not moving yet: the sheet lies flat, so only its front is drawn. */
export const PeelView = ({ front, style }: PeelViewProps) => <FeelView style={style}>{front}</FeelView>;
