import type { RefObject } from 'react';
import type { HostInstance } from 'react-native';

import { Button } from '@/actions/button/Button';
import { FeelView } from '@/core/animation';
import { CloseMark } from '@/core/components/CloseMark';
import { IS_WEB } from '@/core/core.constants';
import type { WebElement } from '@/core/core.types';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { useTheme } from '@/core/theme/ThemeProvider';
import { useToastFocus } from '@/feedback/toast/hooks/useToastFocus';
import { useToastItem } from '@/feedback/toast/hooks/useToastItem';
import { styles, themed } from '@/feedback/toast/toast.styles';
import type { ToastData, ToastDesign, ToastPosition } from '@/feedback/toast/toast.types';
import { isAssertive, isPersistent } from '@/feedback/toast/toast.utils';
import { ToastIcon } from './ToastIcon';

interface ToastItemProps {
  toast: ToastData;
  look: ToastDesign;
  position: ToastPosition;
  duration: number;
  /** What had focus before the Toaster's toasts did */
  focusBefore: RefObject<WebElement | null>;
  /** The Toaster's `closeButton`, already defaulted for the platform */
  closeButton: boolean | undefined;
  closeLabel: string;
}

export const ToastItem = ({ toast: t, look, position, duration, focusBefore, closeButton, closeLabel }: ToastItemProps) => {
  const theme = useTheme();
  const sheet = themed(theme);
  const item = useToastItem(t, {
    duration,
    spring: theme.motion.springs.heavy,
    position,
  });
  const root = useToastFocus(t.open, focusBefore);
  if (!item.mounted) return null;
  const assertive = isAssertive(t.type);

  return (
    <FeelView
      ref={(node: HostInstance | null) => {
        root.current = node as unknown as WebElement | null;
      }}
      style={[styles.item, sheet.item, item.style]}
      {...item.handlers}
    >
      <View
        role={IS_WEB ? (assertive ? 'alert' : 'status') : undefined}
        aria-live={IS_WEB ? (assertive ? 'assertive' : 'polite') : undefined}
        style={[styles.card, sheet.card]}
      >
        {look.icon ? <ToastIcon type={t.type} /> : null}
        <View style={styles.body}>
          <Text size="sm" weight="medium" style={sheet.text}>
            {t.message}
          </Text>
          {t.description ? (
            <Text size="sm" style={sheet.secondary}>
              {t.description}
            </Text>
          ) : null}
        </View>
        {t.action ? (
          <Button
            size="sm"
            variant={look.actionVariant}
            onPress={item.onAction}
            styles={look.actionTinted ? { label: sheet.action } : undefined}
          >
            {t.action.label}
          </Button>
        ) : null}
        {(closeButton ?? isPersistent(t, duration)) ? (
          <Button size="sm" variant="ghost" aria-label={closeLabel} onPress={item.dismiss}>
            <CloseMark color={String(sheet.secondary.color)} />
          </Button>
        ) : null}
      </View>
    </FeelView>
  );
};
