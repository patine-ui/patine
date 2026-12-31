import { IS_WEB } from '@/core/core.constants';
import { startAlign } from '@/core/core.styles';
import { Input } from '@/core/primitives/Input';
import { useSpokenHint } from '@/core/primitives/SpokenHint';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { useDirection, useLabels } from '@/core/theme/ThemeProvider';
import { TYPED_KEYBOARD } from '@/pickers/date/date.constants';
import { styles, themed } from '@/pickers/date/date.styles';
import type { TypedInputProps } from '@/pickers/date/date.types';
import {
  drawDigits,
  drawPatternRest,
  getDatePattern,
  getPatternRest,
  isInPattern,
  isPatternRtl,
  writeDate,
} from '@/pickers/date/typed.utils';

/** Digits all of one width, as wide as any date. */
const WIDEST = new Date(2000, 9, 20);

/** One date as text, with what is still to be typed after it in the quiet ink. */
export const TypedLine = ({
  text,
  words,
  hugs: hugsProp = false,
  locale,
  label,
  required,
  disabled,
  invalid,
  describedBy,
  popup,
  theme,
  style,
  ...input
}: TypedInputProps) => {
  const labels = useLabels();
  const dir = useDirection();
  const { pattern: letters } = labels.dateField;
  const pattern = getDatePattern(locale);
  const order = pattern.order.map((part) => labels.dateColumns[part]).join(', ');
  const hint = useSpokenHint(order, describedBy);
  const rtl = isPatternRtl(pattern);
  // A Hebrew date runs left to right in a page that runs right to left: in a box of its own width, nothing in it jumps as it fills.
  const own = dir === 'rtl' && !rtl;
  const hugs = hugsProp || own;
  const rest = words === undefined ? getPatternRest(text, letters, locale) : '';
  // A phone's input orders and aligns what is typed by the keyboard's language too, so there the digits are drawn over it in one line
  // with the pattern, and the input only holds them and the caret.
  const drawn = !IS_WEB && words === undefined && isInPattern(text, letters, locale);
  const { unseen } = themed(theme);
  const line = rtl ? styles.rtlText : styles.ltrText;

  return (
    <View style={[hugs ? styles.hug : styles.line, rtl ? styles.isRtl : styles.isLtr]}>
      {hugs ? (
        <View aria-hidden style={styles.sizer}>
          {[writeDate(WIDEST, locale), ...(rest ? [drawPatternRest(getPatternRest('', letters, locale), pattern)] : [])].map((widest) => (
            <Text key={widest} theme={theme} numberOfLines={1} style={[styles.digits, styles.width]}>
              {widest}
            </Text>
          ))}
        </View>
      ) : null}
      {rest || drawn ? (
        <Text
          theme={theme}
          aria-hidden
          pointerEvents="none"
          numberOfLines={1}
          style={[styles.rest, hugs && (rtl ? styles.restOverRtl : styles.restOver), line, styles.digits]}
        >
          <Text style={drawn ? style : unseen}>{drawn ? drawDigits(text, pattern) : text}</Text>
          <Text color="textSecondary">{drawPatternRest(rest, pattern)}</Text>
        </Text>
      ) : null}
      <Input
        theme={theme}
        value={words ?? text}
        keyboardType={IS_WEB ? undefined : TYPED_KEYBOARD}
        inputMode={IS_WEB ? 'numeric' : undefined}
        editable={!disabled}
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="done"
        submitBehavior="submit"
        role={popup ? 'combobox' : undefined}
        aria-label={required ? `${label}, ${labels.required}` : label}
        accessibilityHint={order}
        aria-invalid={invalid}
        aria-required={!!required}
        aria-disabled={disabled}
        {...popup}
        {...hint?.describedBy}
        {...(IS_WEB ? { dir: rtl ? 'rtl' : 'ltr' } : null)}
        {...input}
        style={[
          hugs ? styles.hugInput : styles.input,
          style,
          words === undefined ? [rtl ? styles.rtlInput : styles.ltr, styles.digits, drawn && unseen] : [startAlign[dir], unseen],
        ]}
      />
      {hint?.node}
    </View>
  );
};
