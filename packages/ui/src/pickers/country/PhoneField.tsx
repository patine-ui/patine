import { useFocus } from '@/core/a11y/hooks/useFocus';
import { cs } from '@/core/core.styles';
import { FormValue } from '@/core/primitives/FormValue';
import { Input } from '@/core/primitives/Input';
import { View } from '@/core/primitives/View';
import { ThemeScope, useLabels, useTheme } from '@/core/theme/ThemeProvider';
import { FieldEdge } from '@/overlays/sheet/components/FieldEdge';
import { FieldFrame } from '@/overlays/sheet/components/FieldFrame';
import { useFieldFeel } from '@/overlays/sheet/hooks/useFieldFeel';
import { fieldStyles, styles as sheetStyles } from '@/overlays/sheet/sheet.styles';
import { getFieldAccessibility } from '@/overlays/sheet/sheet.utils';
import { CountryPicker } from './CountryPicker';
import { CountryButton } from './components/CountryButton';
import { styles } from './country.styles';
import type { PhoneFieldProps } from './country.types';
import { getCountry, getPhonePlaceholder } from './country.utils';
import { usePhoneField } from './hooks/usePhoneField';

/** A phone number field: the country's flag and calling code to pick from, then the number, grouped as the country writes it. */
export const PhoneField = (props: PhoneFieldProps) => {
  const {
    label,
    placeholder,
    disabled = false,
    error,
    helperText,
    required,
    countries,
    exclude,
    preferred,
    locale,
    preferredLabel,
    allCountriesLabel,
    presentation,
    countrySheetTitle: countrySheetTitleProp,
    sheet,
    style,
    styles: slots,
    theme: themeProp,
    testID,
    name,
  } = props;
  const words = useLabels();
  const countrySheetTitle = countrySheetTitleProp ?? words.country.code;
  const theme = useTheme(themeProp);
  const phone = usePhoneField(props);
  const focus = useFocus();
  const country = getCountry(phone.country);
  const active = focus.focused || phone.picking;
  const feel = useFieldFeel(theme, active, !disabled);
  const invalid = !!error;

  return (
    <ThemeScope theme={themeProp}>
      <View style={style}>
        <FieldFrame label={label} error={error} helperText={helperText} required={required} theme={theme} slots={slots}>
          <View
            onPointerEnter={feel.onHoverIn}
            onPointerLeave={feel.onHoverOut}
            style={[
              sheetStyles.trigger,
              fieldStyles(theme).box,
              invalid && fieldStyles(theme).invalid,
              disabled && cs.disabled,
              slots?.field,
            ]}
          >
            <FieldEdge feel={feel} invalid={invalid} />
            <View style={styles.phoneRow}>
              <CountryPicker
                value={phone.country}
                onValueChange={(code) => code && phone.changeCountry(code)}
                countries={countries}
                exclude={exclude}
                preferred={preferred}
                locale={locale}
                preferredLabel={preferredLabel}
                allCountriesLabel={allCountriesLabel ?? words.country.all}
                showDialCode
                presentation={presentation}
                sheetTitle={countrySheetTitle}
                sheet={sheet}
                onOpenChange={(open) => (open ? phone.openPicker() : phone.closePicker())}
                disabled={disabled}
                theme={themeProp}
                renderTrigger={({ open }) =>
                  country ? (
                    <CountryButton
                      country={country}
                      open={open}
                      picking={phone.picking}
                      disabled={disabled}
                      theme={theme}
                      slots={slots}
                      testID={testID ? `${testID}-country` : undefined}
                    />
                  ) : null
                }
              />
              <Input
                theme={theme}
                value={phone.text}
                onChangeText={phone.changeText}
                onFocus={focus.onFocus}
                onBlur={focus.onBlur}
                placeholder={placeholder ?? getPhonePlaceholder(phone.country)}
                keyboardType="phone-pad"
                textContentType="telephoneNumber"
                autoComplete="tel"
                editable={!disabled}
                {...getFieldAccessibility({ name: label ?? words.country.phone, error, required }, words)}
                style={[styles.phoneInput, slots?.input]}
                testID={testID}
              />
              <FormValue name={name} value={phone.value} required={required} disabled={disabled} onReset={phone.reset} />
            </View>
          </View>
        </FieldFrame>
      </View>
    </ThemeScope>
  );
};
