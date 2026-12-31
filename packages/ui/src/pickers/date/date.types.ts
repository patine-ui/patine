import type React from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

import type { Locale, SlotStyles, ThemableProps, Theme } from '@/core';
import type { PICKER_DISPLAY } from '@/core/core.constants';
import type { PickerDisplay, ValueOf } from '@/core/core.types';
import type { InputProps } from '@/core/primitives/primitives.types';
import type { ChevronInfo, FieldError, PickerFieldSlot, SheetChromeProps, WithPickerField } from '@/overlays/sheet';
import type { CALENDAR_MODE } from '@/pickers/calendar/calendar.constants';
import type {
  CalendarBaseProps,
  CalendarMode,
  CalendarProps,
  CalendarSlot,
  DateRange,
  DateRangePreset,
  DayDisabledRules,
  RangePresetsListProps,
  RangeRules,
} from '@/pickers/calendar/calendar.types';
import type { MultiWheelSlot, WheelColumn, WheelVariant } from '@/pickers/wheel/wheel.types';
import type { DATE_PART, MONTH_FORMAT, TYPED_ENTRY, TYPED_PLACE, TYPED_STATE } from './date.constants';
import type { TypedDateState } from './hooks/useTypedDate';

export type DatePart = ValueOf<typeof DATE_PART>;

export type MonthFormat = ValueOf<typeof MONTH_FORMAT>;

export interface DateWheelPickerProps extends ThemableProps {
  /** The value, when you control it */
  value?: Date;
  /** The value at first, when it keeps its own state */
  defaultValue?: Date;
  /** Called when the user changes the value; never when `value` changes from your code */
  onValueChange?: (date: Date) => void;
  /** Fires on every tick while scrolling (for haptics) */
  onValueChanging?: (date: Date) => void;
  /** A BCP 47 language tag for names and formats, e.g. 'en-US'. Default: the device's */
  locale?: Locale;
  /** The earliest date that can be picked */
  minDate?: Date;
  /** The latest date that can be picked */
  maxDate?: Date;
  /** Column order. Default: from locale (e.g. M/D/Y for en-US, D/M/Y for he) */
  order?: DatePart[];
  /** 'long' (January), 'short' (Jan) or 'numeric' (01). Default: 'long' */
  monthFormat?: MonthFormat;
  /** Years to offer, kept within minDate/maxDate. Default: ±100 from today */
  yearRange?: [number, number];
  /** Loop the day and month wheels. Default: true */
  loop?: boolean;
  /** Wheel row height, in points */
  itemHeight?: number;
  /** Visible wheel rows, an odd number */
  visibleItems?: number;
  /** '3d' cylinder or 'flat' list. Default: '3d' */
  variant?: WheelVariant;
  /** The outer view, for layout */
  style?: StyleProp<ViewStyle>;
  /** Per-part style overrides */
  styles?: SlotStyles<MultiWheelSlot>;
  testID?: string;
}

export type DatePickerProps =
  ({ display?: typeof PICKER_DISPLAY.calendar } & CalendarProps) | ({ display: typeof PICKER_DISPLAY.wheel } & DateWheelPickerProps);

export type DateSheetMode = CalendarMode;

export type DateSheetSelection =
  | { mode?: typeof CALENDAR_MODE.single; value?: Date | null; onConfirm: (date: Date) => void }
  | ({
      mode: typeof CALENDAR_MODE.range;
      value?: DateRange;
      onConfirm: (range: DateRange) => void;
      /** Chips above the days that pick a whole range in one tap, such as `getRangePresets()` */
      presets?: DateRangePreset[];
      /** Any ChipGroup prop for the presets row, such as `showArrows`, `renderItem` or `styles`; `variant: 'segmented'` draws it as a segmented control */
      presetsProps?: RangePresetsListProps;
    } & RangeRules)
  | { mode: typeof CALENDAR_MODE.multiple; value?: Date[]; onConfirm: (dates: Date[]) => void; maxSelections?: number }
  | ({
      mode: typeof CALENDAR_MODE.ranges;
      value?: DateRange[];
      onConfirm: (ranges: DateRange[]) => void;
      maxRanges?: number;
    } & RangeRules);

/** What a date sheet holds while open: one date, a range or a list, depending on the mode. */
export type DateDraft = Date | DateRange | Date[] | DateRange[] | null;

export type DatePickerSheetProps = SheetChromeProps &
  Omit<CalendarBaseProps, 'theme'> &
  DateSheetSelection & {
    /** 'calendar' (default) or 'wheel'. Only single mode can use the wheel */
    display?: PickerDisplay;
    wheelProps?: Partial<DateWheelPickerProps>;
    /** Single mode: confirm as soon as a day is tapped. Default: false */
    confirmOnSelect?: boolean;
    /**
     * Type or paste the date as well as pick it: in the field itself on the web, and at the head of the sheet on phones. For a single date
     * or a range on the calendar, in the locale's own order and digits. Default: true
     */
    typeable?: boolean;
    /** What the browser or the phone may fill in, such as 'birthdate-full' for a birthday, which a browser gets as `bday`. Default: 'off' */
    autoComplete?: InputProps['autoComplete'];
  };

export type DatePickerFieldProps = WithPickerField<DatePickerSheetProps, CalendarSlot>;

/** A date wheel column before its change handlers are attached. */
export type DateColumnSpec = Omit<WheelColumn<number>, 'onValueChange' | 'onValueChanging'>;

/** How the locale writes a date in digits: its order, and what stands between the parts. */
export interface DatePattern {
  order: DatePart[];
  separators: [string, string];
}

/** What one typed text reads as. `short`: its year has two digits, so more may follow. */
export type TypedDay = { state: 'empty' | 'partial' | 'invalid' } | { state: 'date'; date: Date; short: boolean };

export interface TypedRules extends DayDisabledRules, RangeRules {
  locale?: Locale;
  /** Two texts, a start and an end, instead of one */
  range: boolean;
}

/** What the typed texts come to. */
export interface TypedReading {
  state: ValueOf<typeof TYPED_STATE>;
  /** The date or range to confirm; a range has only its start while the end is still to come */
  value?: DateDraft;
  /** Why it can't be chosen, to show under the field */
  problem?: string;
  /** A year has two digits: nothing to say or to turn to yet, since it may go on to four */
  short?: boolean;
}

/** Where the caret stands in a typed text, or what is selected of it */
export interface TypedCaret {
  start: number;
  end: number;
}

export interface TypedDateOptions extends TypedRules {
  /** The confirmed value */
  value: DateDraft | undefined;
  /** Leaving it empty clears it, instead of putting the date back */
  clearable?: boolean;
  /** A new date or range, or null once cleared; only when it isn't the one there was */
  onCommit: (next: DateDraft) => void;
}

export type TypedEntry = ValueOf<typeof TYPED_ENTRY>;

interface TypedNameProps {
  /** The field's name; a range's inputs add Start and End to it */
  label: string;
  locale?: Locale;
  required?: boolean;
  disabled?: boolean;
  /** The message's `id`, under the field or at the head of the panel */
  describedBy?: string;
  autoComplete?: InputProps['autoComplete'];
  theme: Theme;
}

export interface TypedInputProps extends TypedNameProps, Omit<InputProps, keyof TypedNameProps | 'value'> {
  text: string;
  /** At rest: the date in words, which the field itself draws over it */
  words?: string;
  /** As wide as a whole date, for a range's two */
  hugs?: boolean;
  invalid: boolean;
  /** On the web, what the field opens: it makes the input a combobox */
  popup?: object;
}

export interface TypedDateFieldProps extends TypedNameProps {
  typed: TypedDateState;
  range: boolean;
  place: ValueOf<typeof TYPED_PLACE>;
  /** The name a form around it gets the date by: with one, Enter sends the form */
  formName?: string;
  /** The first input's `id` */
  inputId?: string;
  /** The date in words, for a field that isn't being typed in */
  displayValue?: string;
  placeholder?: string;
  error?: FieldError;
  open?: boolean;
  enter?: TypedEntry;
  onOpen?: (enter: TypedEntry) => void;
  /** Enter was pressed: confirms the date, or returns false */
  onEnter: () => boolean;
  clearable?: boolean;
  onClear?: () => void;
  renderChevron?: (info: ChevronInfo) => React.ReactNode;
  slots?: SlotStyles<PickerFieldSlot>;
  testID?: string;
}

export interface TypedHeadProps extends TypedNameProps {
  typed: TypedDateState;
  range: boolean;
  /** It has the line too, where the field isn't typed in itself */
  alone: boolean;
  messageId: string;
  onEnter: () => boolean;
}
