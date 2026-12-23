<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/sheet

**BottomSheet**
```ts
trigger?: React.ReactElement<{ onPress?: (...args: never[]) => void }>
title?: React.ReactNode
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
bottomInset?: number
presentation?: 'auto' | 'bottomSheet' | 'modal'
closeLabel?: string
showCloseButton?: boolean
onOpened?: () => void
onClosed?: () => void
open?: boolean
defaultOpen?: boolean
onOpenChange?: (open: boolean) => void
```

**BottomSheetScrollView**

**PickerField**
```ts
onClear?: () => void
icon?: React.ReactNode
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

**PickerSheet**
```ts
presentation?: 'auto' | 'bottomSheet' | 'modal' | 'dropdown' | 'inline'
onConfirm?: () => void
confirmDisabled?: boolean
title?: React.ReactNode
open?: boolean
onOpenChange?: (open: boolean) => void
confirmLabel?: string
cancelLabel?: string
showCancel?: boolean
sheetProps?: Partial<Omit<BottomSheetProps, keyof TriggeredOpenProps | 'trigger' | 'children'>>
```

Types
```ts
interface PickerFieldTriggerInfo { open: () => void; displayValue: string; disabled: boolean; error?: FieldError }
type FieldError = string | boolean;
```
