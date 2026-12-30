import { FormValue } from '@/core/primitives/FormValue';
import { View } from '@/core/primitives/View';
import { ThemeScope, useLabels, useTheme } from '@/core/theme/ThemeProvider';
import { FieldFrame } from './components/FieldFrame';
import { FieldTrigger } from './components/FieldTrigger';
import { FieldSheetContext } from './hooks/useFieldSheet';
import { usePickerField } from './hooks/usePickerField';
import type { PickerFieldProps } from './sheet.types';

/** A labeled field that opens the sheet `children` renders (by default, a dropdown under it on the web and a bottom sheet on native), and shows `displayValue` once it closes. */
export const PickerField = ({
  label,
  placeholder: placeholderProp,
  displayValue = '',
  icon,
  disabled = false,
  clearable = false,
  onClear,
  name,
  formValue = null,
  onReset,
  renderTrigger,
  inputId,
  renderChevron,
  open,
  defaultOpen,
  onOpenChange,
  presentation,
  error,
  helperText,
  required,
  style,
  styles: slots,
  theme: themeProp,
  testID,
  children,
}: PickerFieldProps) => {
  const words = useLabels();
  const placeholder = placeholderProp ?? words.select;
  const theme = useTheme(themeProp);
  const field = usePickerField({ disabled, presentation, open, defaultOpen, onOpenChange });

  return (
    <ThemeScope theme={themeProp}>
      <View style={style}>
        <FieldFrame label={label} error={error} helperText={helperText} required={required} inputId={inputId} theme={theme} slots={slots}>
          <View ref={field.anchor.ref} collapsable={false}>
            {renderTrigger ? (
              renderTrigger({ open: field.toggle, displayValue, disabled, error })
            ) : (
              <FieldTrigger
                displayValue={displayValue}
                icon={icon}
                placeholder={placeholder}
                label={label}
                open={field.open}
                disabled={disabled}
                clearable={clearable}
                error={error}
                required={required}
                onOpen={field.toggle}
                onClear={onClear}
                renderChevron={renderChevron}
                theme={theme}
                slots={slots}
                testID={testID}
              />
            )}
          </View>
          <FormValue name={name} value={formValue} required={required} disabled={disabled} onReset={onReset} />
        </FieldFrame>
        <FieldSheetContext.Provider value={field.sheet}>
          {children({ open: field.open, onOpenChange: field.hide })}
        </FieldSheetContext.Provider>
      </View>
    </ThemeScope>
  );
};
