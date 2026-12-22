import { useEffect, useRef } from 'react';
import type { HostInstance } from 'react-native';

import { IS_WEB, PLATFORM } from '@/core/core.constants';
import type { WebElement } from '@/core/core.types';
import { View } from '@/core/primitives/View';
import { ThemeScope, useComponentTheme, useDirection, useLabels, usePlatform } from '@/core/theme/ThemeProvider';
import { ToastItem } from './components/ToastItem';
import { useToastClearance } from './hooks/useToastClearance';
import { rememberFocus } from './hooks/useToastFocus';
import { useToasts } from './hooks/useToasts';
import { TOAST_DESIGN, TOAST_DURATION, TOAST_MAX, TOAST_POSITION } from './toast.constants';
import { styles, themed } from './toast.styles';
import type { ToasterProps } from './toast.types';
import { getDefaultPosition, getToasterPadding, setAppInsets } from './toast.utils';

/**
 * Where `toast()` shows its toasts: mount it once, last in your root view, so it draws over the screen. Toasts stack from the
 * top or bottom edge, close on a timer that pauses while touched or hovered, swipe away, and are read out by screen readers.
 */
export const Toaster = ({
  position,
  offset,
  max = TOAST_MAX,
  duration = TOAST_DURATION,
  insets = {},
  closeButton,
  closeLabel: closeLabelProp,
  id,
  theme: themeProp,
  design,
  style,
}: ToasterProps) => {
  const words = useLabels();
  const closeLabel = closeLabelProp ?? words.closeNotification;
  const { theme, themeOverride } = useComponentTheme(themeProp, design);
  const platform = usePlatform();
  const rtl = useDirection() === 'rtl';
  const toasts = useToasts(id, max);
  const look = TOAST_DESIGN[theme.design];
  const side = position ?? getDefaultPosition(platform);
  const edge = offset ?? theme.spacing.lg;
  const view = useRef<HostInstance>(null);
  const before = useRef<WebElement | null>(null);
  const clear = useToastClearance(view, insets, id !== undefined && toasts.length > 0);
  const { top, bottom } = insets;
  useEffect(() => {
    if (id !== undefined) return;
    setAppInsets({ top, bottom });
    return () => setAppInsets({});
  }, [id, top, bottom]);

  return (
    <ThemeScope theme={themeOverride}>
      <View
        ref={view}
        onFocus={IS_WEB ? rememberFocus(before) : undefined}
        aria-live={IS_WEB ? 'polite' : undefined}
        aria-label={IS_WEB ? 'Notifications' : undefined}
        style={[
          styles.toaster,
          side === TOAST_POSITION.top ? styles.fromTop : styles.fromBottom,
          themed(theme).toaster,
          getToasterPadding(clear, edge, rtl),
          style,
        ]}
      >
        {toasts.map((t) => (
          <ToastItem
            key={t.id}
            toast={t}
            look={look}
            position={side}
            focusBefore={before}
            duration={duration}
            closeButton={closeButton ?? (platform === PLATFORM.web || undefined)}
            closeLabel={closeLabel}
          />
        ))}
      </View>
    </ThemeScope>
  );
};
