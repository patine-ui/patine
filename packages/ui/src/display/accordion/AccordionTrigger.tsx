import { ROW_FEEL } from '@/core/animation/animation.constants';
import { withFeel } from '@/core/animation/feel.utils';
import { usePressFeel } from '@/core/animation/hooks/usePressFeel';
import { DisclosureLabel } from '@/core/components/DisclosureLabel';
import { Touchable } from '@/core/primitives/Touchable';
import { View } from '@/core/primitives/View';
import { ACCORDION_LOOK, HEADING_LEVEL } from './accordion.constants';
import { styles, themed } from './accordion.styles';
import type { AccordionTriggerProps } from './accordion.types';
import { useAccordionTrigger } from './hooks/useAccordionTrigger';

/**
 * The heading that opens and closes its item. Its chevron can be any icon (`icon`, `renderIcon`), on either side or none
 * (`iconPosition`), turned or still (`rotation`). On the web, up and down arrows, Home and End move between headings.
 */
export const AccordionTrigger = ({
  children,
  style,
  styles: slots,
  icon,
  renderIcon,
  iconPosition,
  rotation,
  ...rest
}: AccordionTriggerProps) => {
  const { accordion, item, ref, itemProps } = useAccordionTrigger(rest);
  const { theme } = accordion;
  const look = ACCORDION_LOOK;
  const feel = usePressFeel(theme, item.disabled);

  return (
    <View role="heading" aria-level={HEADING_LEVEL}>
      <Touchable
        theme={theme}
        role="button"
        id={item.triggerId}
        // Shut, its content isn't on the page to point at.
        aria-controls={item.open || accordion.forceMount ? item.contentId : undefined}
        aria-expanded={item.open}
        disabled={item.disabled}
        onPress={() => accordion.toggle(item.value)}
        pressFeel={ROW_FEEL}
        {...rest}
        {...withFeel(feel, rest)}
        ref={ref}
        {...itemProps}
        // Each heading is a Tab stop of its own; arrow keys are a shortcut between them.
        focusable={!item.disabled}
        style={[styles.trigger, themed(theme).trigger, style]}
      >
        <DisclosureLabel
          open={item.open}
          theme={theme}
          hover={feel.hover}
          look={look}
          options={{ icon, renderIcon, iconPosition, rotation }}
          labelStyle={slots?.label}
        >
          {children}
        </DisclosureLabel>
      </Touchable>
    </View>
  );
};
