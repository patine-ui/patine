<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/dialog

**AlertDialog**
```ts
confirmLabel?: string
cancelLabel?: string
destructive?: boolean
onConfirm?: () => void
onCancel?: () => void
open?: boolean
defaultOpen?: boolean
onOpenChange?: (open: boolean) => void
dismissible?: boolean
trigger?: DialogPressSlotProps['children']
title?: React.ReactNode
description?: React.ReactNode
```

**AlertDialogAction**
```ts
variant?: 'default' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'link'
href?: string
external?: boolean
size?: 'default' | 'sm' | 'lg' | 'icon' | 'icon-sm' | 'icon-lg'
loading?: boolean
status?: 'idle' | 'pending' | 'success' | 'error'
statusLabels?: Partial<Record<Exclude<ButtonStatus, 'idle'>, string>>
disabled?: boolean
startIcon?: React.ReactNode
endIcon?: React.ReactNode
feedback?: FeedbackEvent | false
```

**AlertDialogCancel**
```ts
variant?: 'default' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'link'
href?: string
external?: boolean
size?: 'default' | 'sm' | 'lg' | 'icon' | 'icon-sm' | 'icon-lg'
loading?: boolean
status?: 'idle' | 'pending' | 'success' | 'error'
statusLabels?: Partial<Record<Exclude<ButtonStatus, 'idle'>, string>>
disabled?: boolean
startIcon?: React.ReactNode
endIcon?: React.ReactNode
feedback?: FeedbackEvent | false
```

**AlertDialogContent**
```ts
showCloseButton?: boolean
closeLabel?: string
```

**AlertDialogDescription**
```ts
size?: 'sm' | 'lg' | 'md' | 'xs' | 'xl' | '2xl' | '3xl' | 'display' | 'hero'
weight?: 'regular' | 'medium' | 'semibold' | 'bold'
font?: 'heading' | 'body' | 'display' | 'numeric' | 'mono'
color?: 'outline' | 'success' | 'text' | 'hover' | 'background' | 'surface' | 'sheet' | 'fill' | 'textSecondary' | 'textDisabled' | 'primary' | 'onPrimary' | 'primaryText' | 'primaryMuted' | 'border' | 'backdrop' | 'indicator' | 'handle' | 'ripple' | 'danger' | 'onDanger' | 'warning' | 'media' | 'onMedia' | 'scrim' | 'knob' | 'rating' | 'fillDivider' | 'onMediaMuted' | 'mediaTrack'
```

**AlertDialogFooter**

**AlertDialogHeader**

**AlertDialogTitle**
```ts
level?: 1 | 2 | 3 | 4
size?: 'sm' | 'lg' | 'md' | 'xs' | 'xl' | '2xl' | '3xl' | 'display' | 'hero'
weight?: 'regular' | 'medium' | 'semibold' | 'bold'
font?: 'heading' | 'body' | 'display' | 'numeric' | 'mono'
color?: 'outline' | 'success' | 'text' | 'hover' | 'background' | 'surface' | 'sheet' | 'fill' | 'textSecondary' | 'textDisabled' | 'primary' | 'onPrimary' | 'primaryText' | 'primaryMuted' | 'border' | 'backdrop' | 'indicator' | 'handle' | 'ripple' | 'danger' | 'onDanger' | 'warning' | 'media' | 'onMedia' | 'scrim' | 'knob' | 'rating' | 'fillDivider' | 'onMediaMuted' | 'mediaTrack'
```

**AlertDialogTrigger**

**Dialog**
```ts
actions?: DialogAction[]
showCloseButton?: boolean
open?: boolean
defaultOpen?: boolean
onOpenChange?: (open: boolean) => void
dismissible?: boolean
trigger?: DialogPressSlotProps['children']
title?: React.ReactNode
description?: React.ReactNode
```

**DialogClose**

**DialogContent**
```ts
showCloseButton?: boolean
closeLabel?: string
```

**DialogDescription**
```ts
size?: 'sm' | 'lg' | 'md' | 'xs' | 'xl' | '2xl' | '3xl' | 'display' | 'hero'
weight?: 'regular' | 'medium' | 'semibold' | 'bold'
font?: 'heading' | 'body' | 'display' | 'numeric' | 'mono'
color?: 'outline' | 'success' | 'text' | 'hover' | 'background' | 'surface' | 'sheet' | 'fill' | 'textSecondary' | 'textDisabled' | 'primary' | 'onPrimary' | 'primaryText' | 'primaryMuted' | 'border' | 'backdrop' | 'indicator' | 'handle' | 'ripple' | 'danger' | 'onDanger' | 'warning' | 'media' | 'onMedia' | 'scrim' | 'knob' | 'rating' | 'fillDivider' | 'onMediaMuted' | 'mediaTrack'
```

**DialogFooter**

**DialogHeader**

**DialogTitle**
```ts
level?: 1 | 2 | 3 | 4
size?: 'sm' | 'lg' | 'md' | 'xs' | 'xl' | '2xl' | '3xl' | 'display' | 'hero'
weight?: 'regular' | 'medium' | 'semibold' | 'bold'
font?: 'heading' | 'body' | 'display' | 'numeric' | 'mono'
color?: 'outline' | 'success' | 'text' | 'hover' | 'background' | 'surface' | 'sheet' | 'fill' | 'textSecondary' | 'textDisabled' | 'primary' | 'onPrimary' | 'primaryText' | 'primaryMuted' | 'border' | 'backdrop' | 'indicator' | 'handle' | 'ripple' | 'danger' | 'onDanger' | 'warning' | 'media' | 'onMedia' | 'scrim' | 'knob' | 'rating' | 'fillDivider' | 'onMediaMuted' | 'mediaTrack'
```

**DialogTrigger**

Types
```ts
type FeedbackEvent = 'press' | 'tick' | 'detent' | 'on' | 'off' | 'select' | 'pop' | 'lift' | 'drop' | 'dismiss' | 'delete' | 'send' | 'success' | 'error';
interface DialogAction extends Omit<ButtonProps, 'children'> { label: string }
```
