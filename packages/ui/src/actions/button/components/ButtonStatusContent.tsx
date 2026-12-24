import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

import { BUTTON_STATUS, WORD_OUT_MS } from '@/actions/button/button.constants';
import { buttonStyles, styles } from '@/actions/button/button.styles';
import type { ButtonStatusProps } from '@/actions/button/button.types';
import { useStatusEnd } from '@/actions/button/hooks/useStatusEnd';
import { useStatusTrip } from '@/actions/button/hooks/useStatusTrip';
import { DURATION } from '@/core/animation/animation.constants';
import { FeelView } from '@/core/animation/feel';
import { useEaseTo } from '@/core/animation/hooks/useEaseTo';
import { useGlowStyle } from '@/core/animation/hooks/useGlowStyle';
import { SpinRing } from '@/core/components/SpinRing';
import { SPIN_SIZE, spinStroke } from '@/core/components/spin.utils';
import { cs } from '@/core/core.styles';
import { View } from '@/core/primitives/View';
import { useTheme } from '@/core/theme/ThemeProvider';
import { StatusMark } from './StatusMark';

/** The marks are drawn with the spinner's own stroke. */
const WEIGHT = spinStroke(SPIN_SIZE);

const STATES = [BUTTON_STATUS.pending, BUTTON_STATUS.success, BUTTON_STATUS.error] as const;

interface FadeProps {
  on: boolean;
  /** When it goes or comes, and how long it takes to go, in ms */
  delay: number;
  outFor?: number;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}

const Fade = ({ on, delay, outFor = WORD_OUT_MS, style, children }: FadeProps) => {
  const fade = useGlowStyle(useEaseTo(on ? 1 : 0, on ? DURATION.fast : outFor, delay));
  return <FeelView style={[style, fade]}>{children}</FeelView>;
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
  const { ending, lands, wordOut, markOut, markOutFor, comes } = useStatusTrip(shown, labels);
  useStatusEnd({ status, seen, onSeen, words, landing: { after: shown === BUTTON_STATUS.success ? lands : 0 } });
  const row = [styles.statusRow, buttonStyles(useTheme()).content];
  const markOf = {
    pending: (
      <View style={styles.mark}>
        <SpinRing color={color} active={shown === BUTTON_STATUS.pending} ending={ending} />
      </View>
    ),
    success: <StatusMark mark="success" on={shown === BUTTON_STATUS.success} weight={WEIGHT} delay={comes} color={markColors.success} />,
    error: <StatusMark mark="error" on={shown === BUTTON_STATUS.error} weight={WEIGHT} delay={comes} color={markColors.error} />,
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
    const on = shown === state;
    return (
      <View key={`${state}-on`} aria-hidden={!on} pointerEvents="none" style={[row, cs.fill, !!label && styles.anchored]}>
        <Fade on={on} delay={on ? comes : markOut} outFor={markOutFor}>
          {markOf[state]}
        </Fade>
        {label ? (
          <Fade on={on} delay={on ? comes : wordOut} style={styles.word}>
            {renderLabel(label)}
          </Fade>
        ) : null}
      </View>
    );
  };
  return (
    <View style={styles.status}>
      <Fade on={shown === BUTTON_STATUS.idle} delay={shown === BUTTON_STATUS.idle ? comes : 0} style={row}>
        {children}
      </Fade>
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
