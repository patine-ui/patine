import { FeelView } from '@/core/animation/feel';
import { usePressFeel } from '@/core/animation/hooks/usePressFeel';
import { useShake } from '@/core/animation/hooks/useShake';
import { IS_WEB } from '@/core/core.constants';
import { cs } from '@/core/core.styles';
import { Input } from '@/core/primitives/Input';
import { View } from '@/core/primitives/View';
import { ThemeScope, useLabels, useTheme } from '@/core/theme/ThemeProvider';
import { UNSEEN_INK } from '@/core/theme/theme.constants';
import { FieldFrame } from '@/overlays/sheet/components/FieldFrame';
import { getFieldAccessibility } from '@/overlays/sheet/sheet.utils';
import { OtpCell } from './components/OtpCell';
import { useInputOTP } from './hooks/useInputOTP';
import { OTP_AUTO_COMPLETE, OTP_INPUT_MODE } from './otp.constants';
import { styles, themed } from './otp.styles';
import type { InputOTPProps } from './otp.types';

/** A one-time code in a box per character. One text field underneath takes typing, pasting and the code the OS reads from a text message. */
export const InputOTP = (props: InputOTPProps) => {
  const {
    inputMode = OTP_INPUT_MODE.numeric,
    secureTextEntry = false,
    variant = 'boxes',
    autoFocus,
    disabled = false,
    error,
    helperText,
    'aria-label': accessibilityLabelProp,
    style,
    styles: slots,
    theme: themeProp,
    testID,
    name,
    required,
  } = props;
  const words = useLabels();
  const accessibilityLabel = accessibilityLabelProp ?? words.otp;
  const theme = useTheme(themeProp);
  const bare = variant === 'bare';
  const otp = useInputOTP(props);
  const feel = usePressFeel(theme, disabled);
  const shake = useShake(error, theme.motion.springs.bounce);

  return (
    <ThemeScope theme={themeProp}>
      <View onPointerEnter={feel.handlers.onHoverIn} onPointerLeave={feel.handlers.onHoverOut} style={[disabled && cs.disabled, style]}>
        <FieldFrame error={error} helperText={helperText} centered theme={theme} slots={slots}>
          <FeelView style={[styles.row, !bare && themed(theme).row, slots?.container, shake]} aria-hidden>
            {otp.cells.map((cell, i) => (
              <OtpCell
                key={cell.key}
                cell={cell}
                hover={feel.hover}
                invalid={!!error}
                bare={bare}
                divided={i > 0}
                theme={theme}
                slots={slots}
                testID={testID ? `${testID}-cell-${cell.key}` : undefined}
              />
            ))}
          </FeelView>
        </FieldFrame>
        <Input
          ref={otp.inputRef}
          theme={theme}
          value={otp.code}
          onChangeText={otp.changeText}
          form={name ? { name, required, disabled, onReset: otp.reset } : undefined}
          {...(IS_WEB && required ? { 'aria-required': true } : null)}
          onFocus={otp.onFocus}
          onBlur={otp.onBlur}
          keyboardType={inputMode === OTP_INPUT_MODE.numeric ? 'number-pad' : 'default'}
          autoCapitalize="none"
          autoCorrect={false}
          textContentType="oneTimeCode"
          autoComplete={OTP_AUTO_COMPLETE}
          secureTextEntry={secureTextEntry}
          autoFocus={autoFocus}
          editable={!disabled}
          {...getFieldAccessibility({ name: accessibilityLabel, error }, words)}
          // Not `caretHidden`: without a caret iOS has no place for its Paste.
          cursorColor={UNSEEN_INK}
          selectionColor={UNSEEN_INK}
          style={[styles.input, cs.unseenField, cs.noOutline]}
          testID={testID}
        />
      </View>
    </ThemeScope>
  );
};
