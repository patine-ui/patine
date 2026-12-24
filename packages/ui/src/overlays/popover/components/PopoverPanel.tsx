import { useEffect, useRef } from 'react';
import { type HostInstance, useWindowDimensions } from 'react-native';

import { FOCUS_TARGETS } from '@/core/a11y/a11y.constants';
import { useReturnFocus } from '@/core/a11y/hooks/useReturnFocus';
import { useSpringPresence } from '@/core/animation/hooks/useSpringPresence';
import { IS_WEB } from '@/core/core.constants';
import { cs } from '@/core/core.styles';
import type { WebElement } from '@/core/core.types';
import { ThemeScope, useTheme } from '@/core/theme/ThemeProvider';
import { usePopoverContext } from '@/overlays/popover/hooks/usePopoverContext';
import { POPOVER_LOOK } from '@/overlays/popover/popover.constants';
import { themed } from '@/overlays/popover/popover.styles';
import type { PopoverContentProps } from '@/overlays/popover/popover.types';
import { toLocalRect } from '@/overlays/sheet/sheet.utils';
import { FloatingModal } from './FloatingModal';
import { FloatingPanel } from './FloatingPanel';

/** The popover by its trigger, in a modal: focus moves into it on the web and goes back to the trigger when it closes. */
export const PopoverPanel = ({
  children,
  side,
  align,
  sideOffset,
  arrow,
  'aria-label': accessibilityLabel,
  style,
  theme: themeProp,
  testID,
}: Omit<PopoverContentProps, 'presentation'>) => {
  const { open, setOpen, anchor } = usePopoverContext();
  const theme = useTheme(themeProp);
  const windowSize = useWindowDimensions();
  const { mounted, progress } = useSpringPresence({ visible: open, spring: theme.motion.springs.snap });
  useReturnFocus(mounted);
  const panel = useRef<HostInstance>(null);
  // With only text in it, focus would go past it to Close, and a screen reader with it.
  const focusText = () => {
    const element = panel.current as unknown as WebElement | null;
    if (IS_WEB && element?.querySelectorAll(FOCUS_TARGETS).length === 0) element.focus();
  };
  const { measure, rect: trigger } = anchor;
  // Measured on every open, also when `open` is set from outside, since the trigger may have scrolled.
  useEffect(() => {
    if (open) measure();
  }, [open, measure]);
  if (!mounted || !trigger) return null;

  return (
    <ThemeScope theme={themeProp}>
      <FloatingModal visible={open} onClose={() => setOpen(false)} onShow={focusText}>
        {(rect) => {
          const area = rect ?? { x: 0, y: 0, ...windowSize };
          return (
            <FloatingPanel
              ref={panel}
              tabIndex={IS_WEB ? -1 : undefined}
              role="dialog"
              aria-label={accessibilityLabel}
              testID={testID}
              pointerEvents={open ? 'auto' : 'none'}
              trigger={toLocalRect(trigger, area)}
              area={area}
              side={side}
              align={align}
              sideOffset={sideOffset ?? POPOVER_LOOK.sideOffset}
              progress={progress}
              ready={!!rect}
              arrowColor={arrow ? theme.colors.sheet : undefined}
              style={[themed(theme).panel, cs.noOutline, style]}
            >
              {children}
            </FloatingPanel>
          );
        }}
      </FloatingModal>
    </ThemeScope>
  );
};
