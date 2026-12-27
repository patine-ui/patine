<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/duration

**DurationPicker**
```ts
value?: number
defaultValue?: number
onValueChange?: (seconds: number) => void
onValueChanging?: (seconds: number) => void
display?: 'list' | 'input' | 'wheel'
showHours?: boolean
showSeconds?: boolean
min?: number
max?: number
minuteInterval?: number
secondInterval?: number
labels?: Partial<DurationLabels>
loop?: boolean
itemHeight?: number
visibleItems?: number
variant?: 'flat' | '3d'
```

**DurationPickerField**
```ts
variant?: 'flat' | '3d'
max?: number
min?: number
display?: 'list' | 'input' | 'wheel'
labels?: Partial<DurationLabels>
title?: React.ReactNode
loop?: boolean
confirmLabel?: string
cancelLabel?: string
showCancel?: boolean
sheetProps?: Partial<Omit<BottomSheetProps, keyof TriggeredOpenProps | 'trigger' | 'children'>>
onValueChanging?: (seconds: number) => void
itemHeight?: number
visibleItems?: number
minuteInterval?: number
showSeconds?: boolean
secondInterval?: number
showHours?: boolean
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

**DurationPickerSheet**
```ts
onConfirm: (seconds: number) => void
title?: React.ReactNode
confirmLabel?: string
cancelLabel?: string
showCancel?: boolean
presentation?: 'auto' | 'bottomSheet' | 'modal'
sheetProps?: Partial<Omit<BottomSheetProps, keyof TriggeredOpenProps | 'trigger' | 'children'>>
open?: boolean
onOpenChange?: (open: boolean) => void
variant?: 'flat' | '3d'
max?: number
min?: number
display?: 'list' | 'input' | 'wheel'
labels?: Partial<DurationLabels>
loop?: boolean
onValueChanging?: (seconds: number) => void
itemHeight?: number
visibleItems?: number
minuteInterval?: number
showSeconds?: boolean
secondInterval?: number
showHours?: boolean
value?: number
```

Functions
```ts
formatDuration: (total: number, { showHours, labels }?: Pick<DurationOptions, "labels" | "showHours">) => string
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
type DurationOptions = Pick< DurationPickerProps, 'showHours' | 'showSeconds' | 'min' | 'max' | 'minuteInterval' | 'secondInterval' | 'labels' >;
```
