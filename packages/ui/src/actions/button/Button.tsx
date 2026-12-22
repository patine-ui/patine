import { Children, type ReactNode, useState } from 'react';
import { ActivityIndicator, StyleSheet } from 'react-native';

import { useReducedMotion } from '@/core/animation';
import { Text } from '@/core/primitives/Text';
import { Touchable } from '@/core/primitives/Touchable';
import { ContentColor } from '@/core/theme/ContentColor';
import { ThemeScope, useComponentTheme } from '@/core/theme/ThemeProvider';
import { isTextContent } from '@/core/utils/text.utils';
import { BUTTON_DESIGN, BUTTON_SIZE, BUTTON_STATUS, BUTTON_VARIANT } from './button.constants';
import { buttonStyles, styles } from './button.styles';
import type { ButtonProps } from './button.types';
import { getButtonBox, getButtonColors, getMarkColors, getShownStatus, iconSideOf, isFilledVariant, isRaisedVariant } from './button.utils';
import { ButtonStatusContent } from './components/ButtonStatusContent';

/**
 * A button in shadcn/ui's variants and sizes, drawn in the active design, with hover, press feedback, a keyboard focus ring,
 * and a 44pt touch area on phones.
 */
export const Button = ({
  children,
  variant = BUTTON_VARIANT.default,
  size = BUTTON_SIZE.default,
  loading = false,
  status,
  statusLabels,
  disabled,
  startIcon,
  endIcon,
  onPress,
  onLongPress,
  theme: themeProp,
  design,
  style,
  styles: slots,
  ...rest
}: ButtonProps) => {
  const { theme, themeOverride } = useComponentTheme(themeProp, design);
  const look = BUTTON_DESIGN[theme.design];
  const sheet = buttonStyles(theme);
  const box = getButtonBox(look, size);
  const blocked = !!disabled || (loading && !status);
  const square = iconSideOf(size);
  // Icons without their own color take the label's, so they match every variant and a restyled label.
  const contentColor = (StyleSheet.flatten(slots?.label)?.color as string | undefined) ?? getButtonColors(theme.colors, variant).text;
  const renderLabel = (text: ReactNode) => (
    <Text
      size={look.textSize[square ?? (size as keyof typeof look.textSize)]}
      weight={look.weight}
      numberOfLines={1}
      style={[styles.label, sheet[`${variant}Label`], variant === BUTTON_VARIANT.link && styles.underline, slots?.label]}
    >
      {text}
    </Text>
  );
  const label = isTextContent(children) ? renderLabel(children) : children;
  const working = status && loading ? BUTTON_STATUS.pending : status;
  // One it mounts with is old news: neither drawn nor announced.
  const [seen, setSeen] = useState(working);
  // Taking the status away starts over, so the next success shows again.
  if (!working && seen) setSeen(undefined);
  const shown = getShownStatus(working, seen);
  // Not `disabled`: the button keeps its focus and its full color while it works and says how it went.
  const held = shown === BUTTON_STATUS.pending || shown === BUTTON_STATUS.success;
  // A tint would muddy a strong fill, so its movement answers alone; with reduce motion nothing moves, and the tint is back.
  const reduced = useReducedMotion();
  const tinted = reduced || !isFilledVariant(variant);
  const spinning = loading && !status;
  const content = (
    <>
      {spinning ? <ActivityIndicator size="small" color={contentColor} /> : startIcon}
      {square && spinning ? null : label}
      {endIcon}
    </>
  );

  return (
    <ThemeScope theme={themeOverride}>
      <Touchable
        pressFeel
        feedbackColor={contentColor}
        role="button"
        disabled={blocked}
        aria-busy={loading || shown === BUTTON_STATUS.pending}
        aria-disabled={blocked || held}
        aria-label={status && isTextContent(children) ? Children.toArray(children).join('') : undefined}
        {...rest}
        hover={tinted}
        ripple={tinted && !held}
        onPress={held ? (e) => e?.preventDefault?.() : onPress}
        onLongPress={held ? undefined : onLongPress}
        style={[styles.button, box, sheet.root, sheet[variant], isRaisedVariant(variant) && !blocked && sheet.raised, style]}
      >
        <ContentColor color={contentColor}>
          {working ? (
            <ButtonStatusContent
              status={working}
              seen={seen}
              onSeen={setSeen}
              words={statusLabels}
              shown={shown}
              labels={square ? undefined : statusLabels}
              color={contentColor}
              markColors={getMarkColors(theme.colors, variant, contentColor)}
              renderLabel={renderLabel}
            >
              {content}
            </ButtonStatusContent>
          ) : (
            content
          )}
        </ContentColor>
      </Touchable>
    </ThemeScope>
  );
};

// Its root is one pressable, so a DropdownMenu or a ListItem takes it as a control of its own instead of wrapping it.
Button.pressable = true;
