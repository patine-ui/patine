import { DURATION } from '@/core/animation/animation.constants';
import { useHoverTransition } from '@/core/animation/hooks/useHoverTransition';
import { useReducedMotion } from '@/core/animation/hooks/useReducedMotion';
import { COLOR_CHANGES } from '@/core/core.constants';
import { cs } from '@/core/core.styles';
import { Text } from '@/core/primitives/Text';
import { Touchable } from '@/core/primitives/Touchable';
import { View } from '@/core/primitives/View';
import { ContentColor } from '@/core/theme/ContentColor';
import { ThemeScope, useLabels, useTheme } from '@/core/theme/ThemeProvider';
import { isTextContent } from '@/core/utils/text.utils';
import { PillRemove } from './components/PillRemove';
import { PILL_VARIANT } from './pill.constants';
import { styles, themed } from './pill.styles';
import type { PillProps } from './pill.types';
import { getPillColors, getRemoveColor, getRemoveLabel, isStrongPill } from './pill.utils';

/**
 * A status or a filter in a small rounded box, with a dot or an icon before its label. With `onPress` it's a button that can
 * be on or off; with `onRemove` it has a ✕. Plain, it's text: nothing answers a mouse.
 */
export const Pill = ({
  children,
  variant = PILL_VARIANT.secondary,
  dot = false,
  startIcon,
  onPress,
  selected,
  onRemove,
  removeLabel,
  removeProps,
  disabled = false,
  'aria-label': name,
  theme: themeProp,
  style,
  styles: slots,
  ...rest
}: PillProps) => {
  const theme = useTheme(themeProp);
  const words = useLabels();
  const sheet = themed(theme);
  const on = selected ? 'on' : variant;
  const { text: color } = getPillColors(theme.colors, variant, selected);
  // As Button: over a strong fill the movement answers alone, and with reduce motion the tint is back.
  const reduced = useReducedMotion();
  const tinted = reduced || !isStrongPill(variant, selected);
  const eased = useHoverTransition(DURATION.fast, COLOR_CHANGES);
  const box = [styles.pill, eased, sheet.shape, sheet[on]];
  const press = {
    role: 'button',
    'aria-label': name,
    'aria-pressed': selected,
    disabled,
    feedbackColor: color,
    hover: tinted,
    ripple: tinted,
    onPress,
  } as const;
  const content = (
    <>
      {dot ? <View aria-hidden style={[styles.dot, sheet[`${on}Dot`]]} /> : null}
      {startIcon}
      {isTextContent(children) ? (
        <Text size="sm" weight="medium" numberOfLines={1} style={[styles.label, eased, sheet[`${on}Label`], slots?.label]}>
          {children}
        </Text>
      ) : (
        children
      )}
    </>
  );

  return (
    <ThemeScope theme={themeProp}>
      <ContentColor color={color}>
        {onPress && !onRemove ? (
          <Touchable {...rest} {...press} pressFeel style={[box, sheet.content, style]}>
            {content}
          </Touchable>
        ) : (
          <View {...rest} aria-label={onPress ? undefined : name} style={[box, disabled && !onPress && cs.disabled, style]}>
            {onPress ? (
              <Touchable {...press} focusRing="inset" style={[styles.body, sheet.shape, sheet.content, sheet.removable]}>
                {content}
              </Touchable>
            ) : (
              <View style={[styles.body, sheet.content, !!onRemove && sheet.removable]}>{content}</View>
            )}
            {onRemove ? (
              <PillRemove
                {...removeProps}
                label={removeLabel ?? getRemoveLabel(words.tagInput.remove, name, children)}
                color={getRemoveColor(theme.colors, variant, selected)}
                disabled={disabled}
                onRemove={onRemove}
              />
            ) : null}
          </View>
        )}
      </ContentColor>
    </ThemeScope>
  );
};
