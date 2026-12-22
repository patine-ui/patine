import type { ReactNode } from 'react';
import { ActivityIndicator } from 'react-native';

import { BUTTON_STATUS } from '@/actions/button/button.constants';
import { buttonStyles, styles } from '@/actions/button/button.styles';
import type { ButtonStatusProps } from '@/actions/button/button.types';
import { useStatusEnd } from '@/actions/button/hooks/useStatusEnd';
import { DURATION, useAnimatedToggle } from '@/core/animation';
import { cs } from '@/core/core.styles';
import { AnimatedView, View } from '@/core/primitives/View';
import { useTheme } from '@/core/theme/ThemeProvider';
import { StatusMark } from './StatusMark';

const STATES = [BUTTON_STATUS.pending, BUTTON_STATUS.success, BUTTON_STATUS.error] as const;

/** One state's content, crossfading with the others in the same place. */
const Layer = ({ on, resting, children }: { on: boolean; resting?: boolean; children: ReactNode }) => {
  const fade = { opacity: useAnimatedToggle(on, DURATION.fast) };
  const row = [styles.statusRow, buttonStyles(useTheme()).content];
  return (
    <AnimatedView aria-hidden={!on && !resting} pointerEvents="none" style={[row, !resting && cs.fill, fade]}>
      {children}
    </AnimatedView>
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
  useStatusEnd({ status, seen, onSeen, words });
  const row = [styles.statusRow, buttonStyles(useTheme()).content];
  const markOf = {
    pending: (
      <View style={styles.mark}>
        <ActivityIndicator size="small" color={color} animating={shown === BUTTON_STATUS.pending} />
      </View>
    ),
    success: <StatusMark mark="success" on={shown === BUTTON_STATUS.success} color={markColors.success} />,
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
          <Layer key={state} on={shown === state}>
            {markOf[state]}
            {label ? renderLabel(label) : null}
          </Layer>
        );
      })}
    </View>
  );
};
