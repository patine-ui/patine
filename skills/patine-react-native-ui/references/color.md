<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/color

**ColorPicker**
```ts
value?: string
defaultValue?: string
onValueChange?: (color: string) => void
colors?: ColorOption[]
showCustom?: boolean
showAlpha?: boolean
onCopy?: (hex: string) => unknown
labels?: Partial<ColorLabels>
```

**ColorPickerField**
```ts
onCopy?: (hex: string) => unknown
colors?: ColorOption[]
labels?: Partial<ColorLabels>
title?: React.ReactNode
confirmLabel?: string
cancelLabel?: string
showCancel?: boolean
sheetProps?: Partial<Omit<BottomSheetProps, keyof TriggeredOpenProps | 'trigger' | 'children'>>
showCustom?: boolean
showAlpha?: boolean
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

**ColorPickerSheet**
```ts
onConfirm: (color: string) => void
title?: React.ReactNode
confirmLabel?: string
cancelLabel?: string
showCancel?: boolean
presentation?: 'auto' | 'bottomSheet' | 'modal'
sheetProps?: Partial<Omit<BottomSheetProps, keyof TriggeredOpenProps | 'trigger' | 'children'>>
open?: boolean
onOpenChange?: (open: boolean) => void
onCopy?: (hex: string) => unknown
colors?: ColorOption[]
labels?: Partial<ColorLabels>
showCustom?: boolean
showAlpha?: boolean
value?: string
```

Functions
```ts
hexToHsv: (hex: string) => Hsv
hsvToHex: ({ hue, saturation, brightness }: Hsv) => string
normalizeHex: (input: string) => string | null
withAlpha: (rgb: string, alpha: number) => string
```

Import these types from their own path:
```ts
import type { PickerFieldTriggerInfo, FieldError, ChevronInfo } from 'patine-ui/sheet';
```

Types
```ts
type ColorOption = string | { value: string; label?: string };
interface PickerFieldTriggerInfo { open: () => void; displayValue: string; disabled: boolean; error?: FieldError }
type FieldError = string | boolean;
interface ChevronInfo { open: boolean; theme: Theme }
interface Hsv { hue: number; saturation: number; brightness: number }
```
