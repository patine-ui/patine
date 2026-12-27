<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/wheel

**MultiWheelPicker**
```ts
columns: WheelColumn[]
separator?: React.ReactNode | ((leftIndex: number) => React.ReactNode)
itemHeight?: number
visibleItems?: number
variant?: 'flat' | '3d'
```

**WheelPicker**
```ts
items: ReadonlyArray<WheelItemInput<T>>
value?: T
defaultValue?: T
onValueChange?: (value: NoInferValue<T>, index: number) => void
onValueChanging?: (value: NoInferValue<T>, index: number) => void
itemHeight?: number
visibleItems?: number
loop?: boolean
keyboardInput?: boolean
variant?: 'flat' | '3d'
rotation?: number
fadeTo?: number
renderItem?: (info: WheelRenderItemInfo<T>) => React.ReactNode
showIndicator?: boolean
renderIndicator?: (theme: Theme) => React.ReactNode
textAlign?: 'auto' | 'start' | 'center' | 'end' | 'left' | 'right' | 'justify'
disabled?: boolean
isEqual?: (a: T, b: T) => boolean
'aria-label'?: string
```

**WheelPickerField**
```ts
items: ReadonlyArray<WheelItemInput<T>>
'aria-label'?: string
variant?: 'flat' | '3d'
textAlign?: 'auto' | 'start' | 'center' | 'end' | 'left' | 'right' | 'justify'
title?: React.ReactNode
rotation?: number
showIndicator?: boolean
loop?: boolean
renderItem?: (info: WheelRenderItemInfo<T>) => React.ReactNode
confirmLabel?: string
cancelLabel?: string
showCancel?: boolean
sheetProps?: Partial<Omit<BottomSheetProps, keyof TriggeredOpenProps | 'trigger' | 'children'>>
onValueChanging?: (value: NoInferValue<T>, index: number) => void
isEqual?: (a: T, b: T) => boolean
itemHeight?: number
visibleItems?: number
keyboardInput?: boolean
fadeTo?: number
renderIndicator?: (theme: Theme) => React.ReactNode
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

**WheelPickerSheet**
```ts
items: ReadonlyArray<WheelItemInput<T>>
onConfirm: (value: NoInferValue<T>) => void
title?: React.ReactNode
confirmLabel?: string
cancelLabel?: string
showCancel?: boolean
presentation?: 'auto' | 'bottomSheet' | 'modal'
sheetProps?: Partial<Omit<BottomSheetProps, keyof TriggeredOpenProps | 'trigger' | 'children'>>
open?: boolean
onOpenChange?: (open: boolean) => void
'aria-label'?: string
disabled?: boolean
variant?: 'flat' | '3d'
textAlign?: 'auto' | 'start' | 'center' | 'end' | 'left' | 'right' | 'justify'
rotation?: number
showIndicator?: boolean
loop?: boolean
renderItem?: (info: WheelRenderItemInfo<T>) => React.ReactNode
onValueChanging?: (value: NoInferValue<T>, index: number) => void
isEqual?: (a: T, b: T) => boolean
itemHeight?: number
visibleItems?: number
keyboardInput?: boolean
fadeTo?: number
renderIndicator?: (theme: Theme) => React.ReactNode
value?: T
```

Import these types from their own path:
```ts
import type { PickerFieldTriggerInfo, FieldError, ChevronInfo } from 'patine-ui/sheet';
```

Types
```ts
type WheelColumn<T = any> = Omit<WheelPickerProps<T>, 'itemHeight' | 'visibleItems' | 'variant' | 'showIndicator' | 'theme'> & { key: string; flex?: number; width?: number; suffix?: string };
type WheelItemInput<T> = WheelItem<T> | (T extends string | number ? T : never);
interface WheelItem<T> { label: string; value: T; disabled?: boolean; key?: string }
interface WheelRenderItemInfo<T> { item: WheelItem<T>; index: number; selected: boolean; theme: Theme }
interface PickerFieldTriggerInfo { open: () => void; displayValue: string; disabled: boolean; error?: FieldError }
type FieldError = string | boolean;
interface ChevronInfo { open: boolean; theme: Theme }
```
