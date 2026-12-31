import { KEEP_FOCUS } from '@/core/a11y/listbox.utils';
import { FeelView } from '@/core/animation/feel';
import { useGlowStyle } from '@/core/animation/hooks/useGlowStyle';
import { useSpringTo } from '@/core/animation/hooks/useSpringTo';
import { IS_ANDROID, IS_WEB } from '@/core/core.constants';
import { cs, startAlign } from '@/core/core.styles';
import { useKeptTap } from '@/core/primitives/keptTaps';
import { Text } from '@/core/primitives/Text';
import { Touchable } from '@/core/primitives/Touchable';
import { Pressable, View } from '@/core/primitives/View';
import { useDirection, useLabels } from '@/core/theme/ThemeProvider';
import { formatDate } from '@/core/utils/date.utils';
import { Chevron } from '@/overlays/sheet/components/Chevron';
import { ClearButton } from '@/overlays/sheet/components/ClearButton';
import { FieldEdge } from '@/overlays/sheet/components/FieldEdge';
import { useFieldFeel } from '@/overlays/sheet/hooks/useFieldFeel';
import { fieldStyles, styles as sheetStyles } from '@/overlays/sheet/sheet.styles';
import { popupProps } from '@/overlays/sheet/sheet.utils';
import { LEAST_SEEN, TYPED_PLACE, VALUE_RANGE_SEPARATOR } from '@/pickers/date/date.constants';
import { styles, themed } from '@/pickers/date/date.styles';
import type { TypedDateFieldProps } from '@/pickers/date/date.types';
import { useTypedField } from '@/pickers/date/hooks/useTypedField';
import { getAutoComplete, getEnds } from '@/pickers/date/typed.utils';
import { TypedLine } from './TypedLine';

/**
 * A field a date is typed in, or a range's two. At rest it is the picker field, the date in words. With the caret in it the same date is
 * in digits; on the web a button at its end opens the calendar, and at the head of a phone's sheet it stands alone.
 */
export const TypedDateField = (props: TypedDateFieldProps) => {
  const { typed, place, range, locale, label, displayValue = '', placeholder, error, required, disabled = false } = props;
  const {
    open = false,
    clearable = false,
    onClear,
    renderChevron,
    describedBy,
    autoComplete,
    inputId,
    enter,
    theme,
    slots,
    testID,
  } = props;
  const dir = useDirection();
  const labels = useLabels();
  const field = useTypedField(props);
  const keepTap = useKeptTap(disabled ? undefined : field.onPress);
  const box = fieldStyles(theme);
  const invalid = !!error;
  const inField = place === TYPED_PLACE.field;
  // At the head of a sheet the date rests in words too, and with none it says how one is typed.
  const resting = inField || (place === TYPED_PLACE.sheet && !!displayValue);
  const writing = !resting || field.focused || typed.touched;
  const feel = useFieldFeel(theme, field.focused || (open && !inField), !disabled);
  const digits = useSpringTo(writing ? 1 : 0, theme.motion.springs.snap);
  const shownDigits = useGlowStyle(digits, { from: LEAST_SEEN });
  const shownWords = useGlowStyle(digits, { from: 1, to: 0 });
  const ends = getEnds(typed.draft);
  const getWords = (at: 0 | 1) => {
    if (writing) return undefined;
    if (!range) return displayValue;
    const day = ends[at];
    return day ? formatDate(day, locale) : '';
  };
  const drawLine = (at: 0 | 1, called: string) => (
    <TypedLine
      {...field.getInput(at)}
      id={at === 0 ? inputId : undefined}
      text={typed.texts[at]}
      words={getWords(at)}
      hugs={range}
      locale={locale}
      label={called}
      required={required}
      disabled={disabled}
      invalid={invalid}
      describedBy={describedBy}
      autoComplete={at === 0 ? getAutoComplete(autoComplete) : 'off'}
      autoFocus={at === 0 && enter === 'caret'}
      // Android would select the text at its first layout after the focus, which can come once a digit is typed: `selection` does it there.
      selectTextOnFocus={!IS_WEB && !IS_ANDROID && !typed.edited[at]}
      popup={IS_WEB && place !== TYPED_PLACE.sheet ? { ...popupProps('dialog'), 'aria-expanded': open } : undefined}
      theme={theme}
      style={slots?.triggerText}
    />
  );

  return (
    <Pressable
      ref={field.box}
      // Only a wider press target for the text: screen readers and the Tab key reach the input itself.
      accessible={false}
      tabIndex={-1}
      testID={testID}
      disabled={disabled}
      onPress={field.onPress}
      onTouchEnd={keepTap}
      onHoverIn={feel.onHoverIn}
      onHoverOut={feel.onHoverOut}
      onPressIn={feel.onPressIn}
      onPressOut={feel.onPressOut}
      {...(IS_WEB ? field.press : null)}
      style={[sheetStyles.trigger, box.box, !disabled && styles.typing, invalid && box.invalid, disabled && cs.disabled, slots?.trigger]}
    >
      <FieldEdge feel={feel} invalid={invalid} />
      <View style={[styles.cell, !resting && styles.still]}>
        {resting ? (
          // The input under it says the same, in the same place.
          <FeelView aria-hidden pointerEvents="none" style={shownWords}>
            <Text
              color={displayValue ? undefined : 'textSecondary'}
              numberOfLines={1}
              style={[startAlign[dir], displayValue ? slots?.triggerText : slots?.placeholder]}
            >
              {displayValue || placeholder}
            </Text>
          </FeelView>
        ) : null}
        <FeelView style={[styles.lines, shownDigits]}>
          {drawLine(0, range ? `${label}, ${labels.time.start}` : label)}
          {range ? (
            <>
              <Text color="textSecondary" aria-hidden style={[styles.dash, !writing && themed(theme).unseen]}>
                {VALUE_RANGE_SEPARATOR.trim()}
              </Text>
              {drawLine(1, `${label}, ${labels.time.end}`)}
            </>
          ) : null}
        </FeelView>
      </View>
      {inField ? (
        <View {...KEEP_FOCUS} onBlur={field.onLeave}>
          <ClearButton
            shown={clearable && !!displayValue && !disabled}
            label={labels.clear}
            onPress={onClear}
            theme={theme}
            style={[styles.clearButton, themed(theme).round, slots?.clear]}
            color={slots?.clear}
          />
        </View>
      ) : null}
      {place === TYPED_PLACE.sheet ? null : (
        <>
          <View {...KEEP_FOCUS} onBlur={field.onLeave} style={styles.calendarButton}>
            <Touchable
              ref={field.button}
              theme={theme}
              ripple={false}
              hover={false}
              role="button"
              aria-label={`${labels.dateField.open}, ${label}`}
              aria-expanded={open}
              {...popupProps('dialog')}
              disabled={disabled}
              onPress={field.onCalendarPress}
              style={[cs.fill, themed(theme).calendarButton]}
            />
          </View>
          <Chevron open={open} hover={feel.over} renderChevron={renderChevron} theme={theme} style={slots?.chevron} />
        </>
      )}
    </Pressable>
  );
};
