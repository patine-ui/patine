<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/month

**MonthPicker**
```ts
value?: Date
defaultValue?: Date
onValueChange?: (month: Date) => void
display?: 'grid' | 'wheel'
locale?: Locale
minDate?: Date
maxDate?: Date
yearRange?: [number, number]
monthFormat?: 'numeric' | 'short' | 'long'
loop?: boolean
itemHeight?: number
visibleItems?: number
variant?: 'flat' | '3d'
```

**MonthPickerField**
```ts
variant?: 'flat' | '3d'
display?: 'grid' | 'wheel'
title?: React.ReactNode
loop?: boolean
confirmLabel?: string
cancelLabel?: string
showCancel?: boolean
sheetProps?: Partial<Omit<BottomSheetProps, keyof TriggeredOpenProps | 'trigger' | 'children'>>
yearRange?: [number, number]
locale?: Locale
minDate?: Date
maxDate?: Date
itemHeight?: number
visibleItems?: number
monthFormat?: 'numeric' | 'short' | 'long'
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

**MonthPickerSheet**
```ts
onConfirm: (month: Date) => void
title?: React.ReactNode
confirmLabel?: string
cancelLabel?: string
showCancel?: boolean
presentation?: 'auto' | 'bottomSheet' | 'modal'
sheetProps?: Partial<Omit<BottomSheetProps, keyof TriggeredOpenProps | 'trigger' | 'children'>>
open?: boolean
onOpenChange?: (open: boolean) => void
variant?: 'flat' | '3d'
display?: 'grid' | 'wheel'
loop?: boolean
yearRange?: [number, number]
locale?: Locale
minDate?: Date
maxDate?: Date
itemHeight?: number
visibleItems?: number
monthFormat?: 'numeric' | 'short' | 'long'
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
