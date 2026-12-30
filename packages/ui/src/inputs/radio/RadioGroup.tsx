import { useId } from 'react';

import { IS_WEB } from '@/core/core.constants';
import { FormValue } from '@/core/primitives/FormValue';
import { View } from '@/core/primitives/View';
import { ThemeScope, useTheme } from '@/core/theme/ThemeProvider';
import { FieldLabel } from '@/overlays/sheet/components/FieldLabel';
import { FieldMessage } from '@/overlays/sheet/components/FieldMessage';
import { getFieldMessage, getMessageId } from '@/overlays/sheet/sheet.utils';
import { useRadioGroupState } from './hooks/useRadioGroupState';
import { RadioGroupContext } from './RadioGroupContext';
import { RadioGroupItem } from './RadioGroupItem';
import { RADIO_VARIANT } from './radio.constants';
import { styles, themed } from './radio.styles';
import type { RadioGroupProps } from './radio.types';

/**
 * A set of options where one can be chosen. Give it `options` ({ value, label }), or put `RadioGroupItem`s inside; arrow keys
 * move and select on the web. `label`, `error` and `helperText` work as in TextField; `variant="card"` boxes each option.
 */
export const RadioGroup = ({
  value,
  defaultValue,
  onValueChange,
  disabled = false,
  orientation = 'vertical',
  variant = RADIO_VARIANT.default,
  label,
  error,
  helperText,
  required = false,
  name,
  theme: themeProp,
  style,
  options,
  children,
  ...rest
}: RadioGroupProps) => {
  const theme = useTheme(themeProp);
  const horizontal = orientation === 'horizontal';
  const sheet = themed(theme);
  const ctx = useRadioGroupState({
    value,
    defaultValue,
    onValueChange,
    disabled,
    theme,
    invalid: !!error,
    variant,
    horizontal,
  });
  const id = useId();
  const message = getFieldMessage(error, helperText);
  const items = options ? options.map((option) => <RadioGroupItem key={option.value} {...option} />) : children;
  const layout = [horizontal && styles.row, sheet.row, variant === RADIO_VARIANT.card && sheet.cards];
  // With no text around the options, `style` lays them out: a gap, a wrap.
  const bare = !label && !message;
  return (
    <ThemeScope theme={themeProp}>
      <RadioGroupContext.Provider value={ctx}>
        <View
          role="radiogroup"
          aria-label={label}
          aria-disabled={disabled}
          {...(IS_WEB && {
            'aria-invalid': !!error,
            'aria-required': required,
            'aria-describedby': message ? getMessageId(id, error) : undefined,
          })}
          style={[bare && layout, style]}
          {...rest}
        >
          {label ? <FieldLabel label={label} invalid={!!error} required={required} theme={theme} /> : null}
          {/* Always here, so a message that comes and goes leaves the options mounted. */}
          <View style={[layout, bare && styles.contents]}>{items}</View>
          {/* Nothing selected, or one that is disabled, sends nothing, as a browser's radios. */}
          <FormValue
            name={name}
            value={() => (ctx.value !== undefined && !options?.some((one) => one.disabled && one.value === ctx.value) ? [ctx.value] : [])}
            required={required}
            disabled={disabled}
            onReset={ctx.reset}
          />
          <FieldMessage fieldId={id} error={error} helperText={helperText} style={styles.message} />
        </View>
      </RadioGroupContext.Provider>
    </ThemeScope>
  );
};
