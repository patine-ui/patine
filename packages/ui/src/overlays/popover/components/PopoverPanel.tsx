import { useWindowDimensions } from 'react-native';

import { IS_WEB } from '@/core/core.constants';
import { cs } from '@/core/core.styles';
import { ThemeScope, useTheme } from '@/core/theme/ThemeProvider';
import { usePopoverPanel } from '@/overlays/popover/hooks/usePopoverPanel';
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
  const theme = useTheme(themeProp);
  const windowSize = useWindowDimensions();
  const { open, close, mounted, progress, panel, trigger, focusText } = usePopoverPanel(theme);
  if (!mounted || !trigger) return null;

  return (
    <ThemeScope theme={themeProp}>
      <FloatingModal visible={open} onClose={close} onShow={focusText}>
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
