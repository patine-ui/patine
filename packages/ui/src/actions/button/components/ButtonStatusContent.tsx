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

/** One state's content, crossfading with the others in the same place. */
const Layer = ({ on, resting, delay = 0, children }: { on: boolean; resting?: boolean; delay?: number; children: ReactNode }) => {
  const fade = useGlowStyle(useEaseTo(on ? 1 : 0, DURATION.fast, delay));
  const row = [styles.statusRow, buttonStyles(useTheme()).content];
  return (
    <FeelView aria-hidden={!on && !resting} pointerEvents="none" style={[row, !resting && cs.fill, fade]}>
      {children}
    </FeelView>
  );
};

/** The label, spinner, check and cross of a button with a `status`, in one place that's as wide as the widest of them. */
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
  return (
    <View style={styles.status}>
      <Layer resting on={shown === BUTTON_STATUS.idle}>
        {children}
      </Layer>
      {STATES.map((state) => {
        const label = labels?.[state];
        return label ? (
          <View key={state} aria-hidden style={[row, styles.sizer]}>
            <View style={styles.mark} />
            {renderLabel(label)}
          </View>
        ) : null;
      })}
      {STATES.map((state) => {
        const label = labels?.[state];
        return (
          <Layer key={state} on={shown === state} delay={after}>
            {markOf[state]}
            {label ? renderLabel(label) : null}
          </Layer>
        );
      })}
    </View>
  );
};
