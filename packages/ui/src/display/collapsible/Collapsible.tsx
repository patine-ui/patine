import { cloneElement, isValidElement } from 'react';

import { ROW_FEEL } from '@/core/animation/animation.constants';
import { FeelView } from '@/core/animation/feel';
import { withFeel } from '@/core/animation/feel.utils';
import { usePressFeel } from '@/core/animation/hooks/usePressFeel';
import { useUnfold } from '@/core/animation/hooks/useUnfold';
import { DisclosureLabel } from '@/core/components/DisclosureLabel';
import { Touchable } from '@/core/primitives/Touchable';
import { View } from '@/core/primitives/View';
import { ThemeScope, useTheme } from '@/core/theme/ThemeProvider';
import { hasShorthand } from '@/core/utils/shorthand.utils';
import { CollapsibleContext, useCollapsibleContext } from './CollapsibleContext';
import { COLLAPSIBLE_LOOK } from './collapsible.constants';
import { styles, themed } from './collapsible.styles';
import type { CollapsibleContentProps, CollapsibleProps, CollapsibleTriggerProps, SlotProps } from './collapsible.types';
import { useCollapsible } from './hooks/useCollapsible';

/**
 * A section that shows and hides its content. Give it a `trigger` and its children are the content; or compose a
 * CollapsibleTrigger and the CollapsibleContent it opens for full control.
 */
export const Collapsible = (props: CollapsibleProps) => {
  const {
    open: _open,
    defaultOpen: _defaultOpen,
    onOpenChange: _onOpenChange,
    disabled: _disabled,
    theme: themeProp,
    trigger,
    children,
    ...rest
  } = props;
  const theme = useTheme(themeProp);
  const ctx = useCollapsible(props, theme);
  return (
    <ThemeScope theme={themeProp}>
      <CollapsibleContext.Provider value={ctx}>
        <View {...rest}>
          {hasShorthand(trigger) ? (
            <>
              <CollapsibleTrigger asChild={isValidElement(trigger)}>{trigger}</CollapsibleTrigger>
              <CollapsibleContent>{children}</CollapsibleContent>
            </>
          ) : (
            children
          )}
        </View>
      </CollapsibleContext.Provider>
    </ThemeScope>
  );
};

/**
 * Opens and closes its Collapsible. Draws its label with a chevron that can be any icon (`icon`, `renderIcon`), on either side
 * or none (`iconPosition`), turned or still (`rotation`). With `asChild`, its one child is the trigger.
 */
export const CollapsibleTrigger = ({
  children,
  asChild = false,
  style,
  styles: slots,
  icon,
  renderIcon,
  iconPosition,
  rotation,
  ...rest
}: CollapsibleTriggerProps) => {
  const ctx = useCollapsibleContext();
  const { theme } = ctx;
  const look = COLLAPSIBLE_LOOK;
  const feel = usePressFeel(theme, ctx.disabled);

  if (asChild && isValidElement<SlotProps>(children))
    return cloneElement(children, {
      id: ctx.triggerId,
      'aria-expanded': ctx.open,
      'aria-controls': ctx.open ? ctx.contentId : undefined,
      disabled: ctx.disabled || children.props.disabled,
      onPress: (...args: never[]) => {
        children.props.onPress?.(...args);
        ctx.toggle();
      },
    });

  return (
    <Touchable
      ref={ctx.triggerRef}
      theme={theme}
      role="button"
      id={ctx.triggerId}
      aria-controls={ctx.open ? ctx.contentId : undefined}
      aria-expanded={ctx.open}
      disabled={ctx.disabled}
      onPress={ctx.toggle}
      pressFeel={ROW_FEEL}
      {...rest}
      {...withFeel(feel, rest)}
      style={[styles.trigger, themed(theme).trigger, style]}
    >
      <DisclosureLabel
        open={ctx.open}
        theme={theme}
        hover={feel.hover}
        look={look}
        options={{ icon, renderIcon, iconPosition, rotation }}
        labelStyle={slots?.label}
      >
        {children}
      </DisclosureLabel>
    </Touchable>
  );
};

/** What the Collapsible shows while open. It opens and shuts on a spring that a second press turns around (at once with reduce motion), and it unmounts once closed. */
export const CollapsibleContent = ({ style, children, ...rest }: CollapsibleContentProps) => {
  const { open, theme, contentId, triggerId } = useCollapsibleContext();
  const collapse = useUnfold(open, theme.motion.springs.heavy);
  if (!collapse.mounted) return null;
  return (
    <FeelView role="region" id={contentId} aria-labelledby={triggerId} aria-hidden={!open} style={collapse.style}>
      <View onLayout={collapse.onContentLayout} style={style} {...rest}>
        {children}
      </View>
    </FeelView>
  );
};
