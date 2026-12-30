import { useDrawnLocale } from '@/core/hooks/useDrawnLocale';
import { PickerField } from '@/overlays/sheet';
import { useFieldValue } from '@/overlays/sheet/hooks/useFieldValue';
import type { FieldValueProps } from '@/overlays/sheet/sheet.types';
import { splitFieldProps } from '@/overlays/sheet/sheet.utils';
import { CALENDAR_MODE } from '@/pickers/calendar/calendar.constants';
import { DatePickerSheet } from './DatePickerSheet';
import type { DateDraft, DatePickerFieldProps, DatePickerSheetProps } from './date.types';
import { dateForForm, formatDateValue } from './date.utils';

/** A field that opens a DatePickerSheet and shows the confirmed date, range or dates. */
export const DatePickerField = (props: DatePickerFieldProps) => {
  const { field, sheet } = splitFieldProps(props);
  const v = useFieldValue(props as FieldValueProps<DateDraft>);
  const { mode } = props;
  const several = mode === CALENDAR_MODE.multiple || mode === CALENDAR_MODE.ranges;
  const locale = useDrawnLocale(props.locale);
  return (
    <PickerField
      {...field}
      onClear={v.clear}
      {...v.form(dateForForm)}
      {...(several && v.value === null ? { formValue: [] } : null)}
      displayValue={field.displayValue ?? formatDateValue((v.value ?? undefined) as DatePickerFieldProps['value'], locale)}
    >
      {(state) => (
        <DatePickerSheet title={field.label} {...({ ...sheet, ...state, value: v.value, onConfirm: v.confirm } as DatePickerSheetProps)} />
      )}
    </PickerField>
  );
};
