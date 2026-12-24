import { type RefObject, useEffect } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

import { FeelView } from '@/core/animation/feel';
import { useEaseTo } from '@/core/animation/hooks/useEaseTo';
import { useGlowStyle } from '@/core/animation/hooks/useGlowStyle';
import { useInkRing } from '@/core/animation/hooks/useInkRing';
import { useReducedMotion } from '@/core/animation/hooks/useReducedMotion';
import { InkRing } from '@/core/components/InkRing';
import { ringShape } from '@/core/components/ring.utils';
import { SpinDots } from '@/core/components/SpinRing';
import type { Theme } from '@/core/theme/theme.types';
import { COMPLETION_LOOK, TRACK_MS } from '@/feedback/completion/completion.constants';
import { styles } from '@/feedback/completion/completion.styles';
import type { CompletionPlan, CompletionShape } from '@/feedback/completion/completion.types';

interface OrbitProps {
  shape: CompletionShape;
  plan: CompletionPlan;
  /** The orbit is there and unlit: it failed */
  unlit: boolean;
  settled: boolean;
  theme: Theme;
  /** Given the knock the ring takes as the core lands in it */
  knock: RefObject<(() => void) | undefined>;
  style: StyleProp<ViewStyle>;
}

/** The ring of ink the work runs on, and the faint orbit a failure leaves. */
export const Orbit = ({ shape, plan, unlit, settled, theme, knock, style }: OrbitProps) => {
  const { side, ring: stroke, core } = shape;
  const color = theme.colors[COMPLETION_LOOK.ring];
  const waiting = useReducedMotion() && plan.ring === 'orbit';
  const ring = useInkRing(waiting ? 'off' : plan.ring, {
    size: side,
    stroke,
    springs: theme.motion.springs,
    duration: plan.ringMs,
    delay: plan.ringDelay,
    settled,
  });
  useEffect(() => {
    knock.current = ring.knock;
  }, [knock, ring.knock]);
  const track = useGlowStyle(useEaseTo(unlit ? 1 : 0, TRACK_MS, plan.track, unlit && settled ? 1 : 0), {
    to: COMPLETION_LOOK.trackOpacity,
  });
  return (
    <>
      <FeelView style={[styles.part, ringShape(side, stroke, color).ring, track]} />
      <InkRing ring={ring} size={side} stroke={stroke} color={color} style={[styles.part, style]} />
      {waiting ? <SpinDots size={core} color={color} /> : null}
    </>
  );
};
