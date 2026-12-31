<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/sheet

**BottomSheet**
```ts
trigger?: React.ReactElement<{ onPress?: (...args: never[]) => void }>
title?: React.ReactNode
'aria-label'?: string
headerRight?: React.ReactNode
headerLeft?: React.ReactNode
footer?: React.ReactNode
enableSwipeToClose?: boolean
draggable?: boolean
expandable?: boolean
expandedHeight?: number
snapPoints?: readonly SnapPoint[]
activeSnapPoint?: SnapPoint
defaultActiveSnapPoint?: SnapPoint
onActiveSnapPointChange?: (snapPoint: SnapPoint) => void
showHandle?: boolean
closeOnBackdropPress?: boolean
maxHeightRatio?: number
height?: number
scrollable?: boolean
bottomInset?: number
presentation?: 'auto' | 'bottomSheet' | 'modal'
closeLabel?: string
showCloseButton?: boolean
onOpened?: () => void
onClosed?: () => void
open?: boolean
defaultOpen?: boolean
onOpenChange?: (open: boolean) => void
returnFocusRef?: RefObject<HostInstance | null>
```

**BottomSheetScrollView**

**PickerField**
```ts
onClear?: () => void
formValue?: FormEntry | (() => FormEntry)
onReset?: () => void
icon?: React.ReactNode
inputId?: string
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
name?: string
open?: boolean
defaultOpen?: boolean
onOpenChange?: (open: boolean) => void
```

**PickerSheet**
```ts
presentation?: 'auto' | 'bottomSheet' | 'modal' | 'dropdown' | 'inline'
onConfirm?: () => void
confirmDisabled?: boolean
overlay?: React.ReactNode
onPressOutside?: () => void
open?: boolean
onOpenChange?: (open: boolean) => void
title?: React.ReactNode
confirmLabel?: string
cancelLabel?: string
showCancel?: boolean
sheetProps?: Partial<Omit<BottomSheetProps, keyof TriggeredOpenProps | 'trigger' | 'children'>>
```

Functions
```ts
useDraft: <V>(value: V, visible: boolean, { resetKey, commit }?: DraftOptions<V>) => [V, (v: V) => void]
useFieldValue: <V>({ value, defaultValue, onValueChange }: FieldValueProps<V>) => { value: V | null; confirm: (next: V) => void; clear: () => void; form: (write: (value: NonNullable<V>) => FormEntry) => { formValue: () => FormEntry; onReset: (() => void) | undefined; }; }
useSheetScroll: () => Pick<ScrollViewProps, "onScroll" | "bounces" | "nestedScrollEnabled" | "scrollEnabled" | "scrollEventThrottle">
getSnapTarget: (shown: number, vy: number, heights: readonly number[], canClose: boolean, current?: number) => number | null
```

Types
```ts
type SnapPoint = number | 'content';
type FormEntry = string | readonly string[] | null;
interface PickerFieldTriggerInfo { open: () => void; displayValue: string; disabled: boolean; error?: FieldError }
type FieldError = string | boolean;
interface ChevronInfo { open: boolean; theme: Theme }
interface DraftOptions<V> { resetKey?: unknown; commit?: (v: V) => void }
```
