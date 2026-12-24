import type { ReactNode } from 'react';

import { BUTTON_STATUS } from '@/actions/button/button.constants';
import { buttonStyles, styles } from '@/actions/button/button.styles';
import type { ButtonStatusProps } from '@/actions/button/button.types';
import { useStatusEnd } from '@/actions/button/hooks/useStatusEnd';
import { useStatusTrip } from '@/actions/button/hooks/useStatusTrip';
import { DURATION } from '@/core/animation/animation.constants';
import { FeelView } from '@/core/animation/feel';
import { useEaseTo } from '@/core/animation/hooks/useEaseTo';
import { useGlowStyle } from '@/core/animation/hooks/useGlowStyle';
import { SpinRing } from '@/core/components/SpinRing';
import { cs } from '@/core/core.styles';
import { View } from '@/core/primitives/View';
import { useTheme } from '@/core/theme/ThemeProvider';
import { StatusMark } from './StatusMark';

const STATES = [BUTTON_STATUS.pending, BUTTON_STATUS.success, BUTTON_STATUS.error] as const;

interface LayerProps {
  on: boolean;
  /** The button's own content, which gives it its height */
  resting?: boolean;
  /** Its mark stands where the others' do, and its label comes to it */
  anchored?: boolean;
  delay?: number;
  children: ReactNode;
}

/** One state's content, crossfading with the others in the same place. */
const Layer = ({ on, resting, anchored, delay = 0, children }: LayerProps) => {
  const fade = useGlowStyle(useEaseTo(on ? 1 : 0, DURATION.fast, delay));
  const row = [styles.statusRow, buttonStyles(useTheme()).content, anchored && styles.anchored];
  return (
    <FeelView aria-hidden={!on && !resting} pointerEvents="none" style={[row, !resting && cs.fill, fade]}>
      {children}
    </FeelView>
  );
};

/** The label, spinner, check and cross of a button with a `status`, in one place that's as wide as the widest of them. The marks with labels share one spot, so a check is drawn where its ring closed. */
export const ButtonStatusContent = ({
  status,
  seen,
  onSeen,
  words,
  shown,
  labels,
  color,
  markColors,
  renderLabel,
  children,
}: ButtonStatusProps) => {
  const { ending, after } = useStatusTrip(shown);
  useStatusEnd({ status, seen, onSeen, words, landing: { after } });
  const row = [styles.statusRow, buttonStyles(useTheme()).content];
  const markOf = {
    pending: (
      <View style={styles.mark}>
        <SpinRing color={color} active={shown === BUTTON_STATUS.pending} ending={ending} />
      </View>
    ),
    success: <StatusMark mark="success" on={shown === BUTTON_STATUS.success} delay={after} color={markColors.success} />,
    error: <StatusMark mark="error" on={shown === BUTTON_STATUS.error} color={markColors.error} />,
  };
  const labelled = STATES.filter((state) => labels?.[state]);
  const sizers = labelled.map((state) => (
    <View key={state} aria-hidden style={[row, styles.sizer]}>
      <View style={styles.mark} />
      {renderLabel(labels?.[state] ?? '')}
    </View>
  ));
  const layerOf = (state: (typeof STATES)[number]) => {
    const label = labels?.[state];
    return (
      <Layer key={`${state}-on`} on={shown === state} anchored={!!label} delay={after}>
        {markOf[state]}
        {label ? renderLabel(label) : null}
      </Layer>
    );
  };
  return (
    <View style={styles.status}>
      <Layer resting on={shown === BUTTON_STATUS.idle}>
        {children}
      </Layer>
      {sizers}
      {labelled.length > 0 ? (
        <View pointerEvents="none" style={[cs.fill, styles.anchorBox]}>
          <View style={styles.anchor}>
            {sizers}
            {labelled.map(layerOf)}
          </View>
        </View>
      ) : null}
      {STATES.filter((state) => !labels?.[state]).map(layerOf)}
    </View>
  );
};
