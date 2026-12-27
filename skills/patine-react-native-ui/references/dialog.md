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
variant?: 'lead' | 'caption' | 'overline' | 'quote' | 'code'
size?: 'sm' | 'lg' | 'md' | 'xs' | 'xl' | '2xl' | '3xl' | 'display' | 'hero'
weight?: 'regular' | 'medium' | 'semibold' | 'bold'
font?: 'heading' | 'body' | 'display' | 'mono' | 'numeric'
color?: ThemeColor
italic?: boolean
underline?: boolean
strikethrough?: boolean
highlight?: boolean | 'success' | 'warning' | 'danger'
align?: 'start' | 'center' | 'end'
leading?: 'normal' | 'tight' | 'relaxed'
tracking?: 'normal' | 'tight' | 'wider' | 'wide'
transform?: 'uppercase' | 'lowercase' | 'capitalize'
wrap?: 'balance' | 'pretty'
```

**AlertDialogFooter**

**AlertDialogHeader**

**AlertDialogTitle**
```ts
level?: 1 | 2 | 3 | 4
size?: 'sm' | 'lg' | 'md' | 'xs' | 'xl' | '2xl' | '3xl' | 'display' | 'hero'
underline?: boolean
weight?: 'regular' | 'medium' | 'semibold' | 'bold'
font?: 'heading' | 'body' | 'display' | 'mono' | 'numeric'
color?: ThemeColor
italic?: boolean
strikethrough?: boolean
highlight?: boolean | 'success' | 'warning' | 'danger'
align?: 'start' | 'center' | 'end'
leading?: 'normal' | 'tight' | 'relaxed'
tracking?: 'normal' | 'tight' | 'wider' | 'wide'
transform?: 'uppercase' | 'lowercase' | 'capitalize'
wrap?: 'balance' | 'pretty'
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
variant?: 'lead' | 'caption' | 'overline' | 'quote' | 'code'
size?: 'sm' | 'lg' | 'md' | 'xs' | 'xl' | '2xl' | '3xl' | 'display' | 'hero'
weight?: 'regular' | 'medium' | 'semibold' | 'bold'
font?: 'heading' | 'body' | 'display' | 'mono' | 'numeric'
color?: ThemeColor
italic?: boolean
underline?: boolean
strikethrough?: boolean
highlight?: boolean | 'success' | 'warning' | 'danger'
align?: 'start' | 'center' | 'end'
leading?: 'normal' | 'tight' | 'relaxed'
tracking?: 'normal' | 'tight' | 'wider' | 'wide'
transform?: 'uppercase' | 'lowercase' | 'capitalize'
wrap?: 'balance' | 'pretty'
```

**DialogFooter**

**DialogHeader**

**DialogTitle**
```ts
level?: 1 | 2 | 3 | 4
size?: 'sm' | 'lg' | 'md' | 'xs' | 'xl' | '2xl' | '3xl' | 'display' | 'hero'
underline?: boolean
weight?: 'regular' | 'medium' | 'semibold' | 'bold'
font?: 'heading' | 'body' | 'display' | 'mono' | 'numeric'
color?: ThemeColor
italic?: boolean
strikethrough?: boolean
highlight?: boolean | 'success' | 'warning' | 'danger'
align?: 'start' | 'center' | 'end'
leading?: 'normal' | 'tight' | 'relaxed'
tracking?: 'normal' | 'tight' | 'wider' | 'wide'
transform?: 'uppercase' | 'lowercase' | 'capitalize'
wrap?: 'balance' | 'pretty'
```

**DialogTrigger**

Import these types from their own path:
```ts
import type { ButtonStatus } from 'patine-ui/button';
import type { FeedbackEvent } from 'patine-ui/core';
import type { ThemeColor } from 'patine-ui/text';
```

Types
```ts
type ButtonStatus = 'idle' | 'pending' | 'success' | 'error';
type FeedbackEvent = 'press' | 'tick' | 'detent' | 'on' | 'off' | 'select' | 'stay' | 'pop' | 'lift' | 'drop' | 'dismiss' | 'delete' | 'send' | 'success' | 'error';
type ThemeColor = 'outline' | 'success' | 'text' | 'hover' | 'background' | 'surface' | 'sheet' | 'fill' | 'textSecondary' | 'textDisabled' | 'primary' | 'onPrimary' | 'primaryText' | 'primaryMuted' | 'border' | 'backdrop' | 'indicator' | 'handle' | 'ripple' | 'danger' | 'onDanger' | 'warning' | 'media' | 'onMedia' | 'scrim' | 'knob' | 'rating' | 'fillDivider' | 'onMediaMuted' | 'mediaTrack';
interface DialogAction extends Omit<ButtonProps, 'children'> { label: string }
```
