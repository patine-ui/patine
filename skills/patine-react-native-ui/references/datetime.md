<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/datetime

**DateTimePicker**
```ts
value?: Date
defaultValue?: Date
onValueChange?: (date: Date) => void
display?: 'calendar' | 'wheel'
timePosition?: 'beside' | 'below'
timeDisplay?: 'list' | 'input' | 'wheel' | 'dial'
minDate?: Date
maxDate?: Date
formatDay?: (date: Date, locale?: Locale) => string
calendarProps?: DateTimeCalendarProps
itemHeight?: number
visibleItems?: number
variant?: 'flat' | '3d'
separator?: React.ReactNode
loop?: boolean
onValueChanging?: (date: Date) => void
locale?: Locale
format?: 'auto' | '12h' | '24h'
minuteInterval?: number
showSeconds?: boolean
secondInterval?: number
padHours?: boolean
dayPeriodLabels?: [string, string]
dayPeriodFirst?: boolean
```

**DateTimePickerField**
```ts
variant?: 'flat' | '3d'
separator?: React.ReactNode
display?: 'calendar' | 'wheel'
title?: React.ReactNode
loop?: boolean
confirmLabel?: string
cancelLabel?: string
showCancel?: boolean
sheetProps?: Partial<Omit<BottomSheetProps, keyof TriggeredOpenProps | 'trigger' | 'children'>>
onValueChanging?: (date: Date) => void
locale?: Locale
minDate?: Date
maxDate?: Date
itemHeight?: number
visibleItems?: number
format?: 'auto' | '12h' | '24h'
minuteInterval?: number
showSeconds?: boolean
secondInterval?: number
padHours?: boolean
dayPeriodLabels?: [string, string]
dayPeriodFirst?: boolean
timePosition?: 'beside' | 'below'
timeDisplay?: 'list' | 'input' | 'wheel' | 'dial'
formatDay?: (date: Date, locale?: Locale) => string
calendarProps?: DateTimeCalendarProps
value?: V | null
defaultValue?: V | null
onValueChange?: (value: V | null) => void
label?: string
placeholder?: string
displayValue?: string
disabled?: boolean
clearable?: boolean
renderTrigger?: (info: PickerFieldTriggerInfo) => React.ReactNode
renderChevron?: (info: ChevronInfo) => React.ReactNode
presentation?: 'auto' | 'bottomSheet' | 'modal' | 'dropdown' | 'inline'
error?: FieldError
helperText?: string
required?: boolean
open?: boolean
defaultOpen?: boolean
onOpenChange?: (open: boolean) => void
```

**DateTimePickerSheet**
```ts
onConfirm: (date: Date) => void
title?: React.ReactNode
confirmLabel?: string
cancelLabel?: string
showCancel?: boolean
presentation?: 'auto' | 'bottomSheet' | 'modal'
sheetProps?: Partial<Omit<BottomSheetProps, keyof TriggeredOpenProps | 'trigger' | 'children'>>
open?: boolean
onOpenChange?: (open: boolean) => void
variant?: 'flat' | '3d'
separator?: React.ReactNode
display?: 'calendar' | 'wheel'
loop?: boolean
onValueChanging?: (date: Date) => void
locale?: Locale
minDate?: Date
maxDate?: Date
itemHeight?: number
visibleItems?: number
format?: 'auto' | '12h' | '24h'
minuteInterval?: number
showSeconds?: boolean
secondInterval?: number
padHours?: boolean
dayPeriodLabels?: [string, string]
dayPeriodFirst?: boolean
timePosition?: 'beside' | 'below'
timeDisplay?: 'list' | 'input' | 'wheel' | 'dial'
formatDay?: (date: Date, locale?: Locale) => string
calendarProps?: DateTimeCalendarProps
value?: Date
```

Import these types from their own path:
```ts
import type { PickerFieldTriggerInfo, FieldError, ChevronInfo } from 'patine-ui/sheet';
```

Types
```ts
interface PickerFieldTriggerInfo { open: () => void; displayValue: string; disabled: boolean; error?: FieldError }
type FieldError = string | boolean;
interface ChevronInfo { open: boolean; theme: Theme }
```
