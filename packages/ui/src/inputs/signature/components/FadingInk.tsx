import { useEffect, useState } from 'react';

import { FeelView } from '@/core/animation/feel';
import { useGlowStyle } from '@/core/animation/hooks/useGlowStyle';
import { useSpringPresence } from '@/core/animation/hooks/useSpringPresence';
import { cs } from '@/core/core.styles';
import { useTheme } from '@/core/theme/ThemeProvider';
import type { SignatureStroke } from '@/inputs/signature/signature.types';
import { Stroke } from './Stroke';

interface Props {
  strokes: readonly SignatureStroke[];
  color: string;
  width: number;
}

/** What an undo or a clear took away, on its way out. Give each one a `key` of its own. */
export const FadingInk = ({ strokes, color, width }: Props) => {
  const [visible, setVisible] = useState(true);
  useEffect(() => setVisible(false), []);
  const { mounted, progress } = useSpringPresence({ visible, spring: useTheme().motion.springs.snap, appear: false });
  const fading = useGlowStyle(progress);
  if (!mounted) return null;
  return (
    <FeelView pointerEvents="none" style={[cs.fill, fading]}>
      {strokes.map((stroke, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: they never change once they're leaving.
        <Stroke key={i} stroke={stroke} color={color} width={width} />
      ))}
    </FeelView>
  );
};
