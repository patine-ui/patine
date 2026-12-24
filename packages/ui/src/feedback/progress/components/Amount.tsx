import type { ReactNode } from 'react';

import { FeelView } from '@/core/animation/feel';
import { useEaseTo } from '@/core/animation/hooks/useEaseTo';
import { useGlowStyle } from '@/core/animation/hooks/useGlowStyle';
import { MARK_OUT_MS, TEXT_OUT_MS } from '@/feedback/progress/progress.constants';

/** The amount as it's written, which gives its place to the mark at the end. It keeps its room, so nothing moves. */
export const Amount = ({ given, children }: { given: boolean; children: ReactNode }) => (
  <FeelView style={useGlowStyle(useEaseTo(given ? 0 : 1, TEXT_OUT_MS, given ? 0 : MARK_OUT_MS))}>{children}</FeelView>
);
