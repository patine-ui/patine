<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/modal

**Drawer**
```ts
side?: 'start' | 'end'
size?: 'sm' | 'lg' | 'md' | 'full' | 'xl'
actions?: DialogAction[]
showCloseButton?: boolean
open?: boolean
defaultOpen?: boolean
onOpenChange?: (open: boolean) => void
dismissible?: boolean
trigger?: DialogPressSlotProps['children']
title?: React.ReactNode
description?: React.ReactNode
returnFocusRef?: RefObject<HostInstance | null>
footer?: React.ReactNode
```

**DrawerBody**

**DrawerClose**

**DrawerContent**
```ts
side?: 'start' | 'end'
size?: 'sm' | 'lg' | 'md' | 'full' | 'xl'
showCloseButton?: boolean
closeLabel?: string
```

**DrawerDescription**
```ts
role?: Role | 'paragraph'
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

**DrawerFooter**

**DrawerHeader**

**DrawerTitle**
```ts
level?: 1 | 2 | 3 | 4
size?: 'sm' | 'lg' | 'md' | 'xs' | 'xl' | '2xl' | '3xl' | 'display' | 'hero'
role?: Role | 'paragraph'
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

**DrawerTrigger**

**Modal**
```ts
size?: 'sm' | 'lg' | 'md' | 'full' | 'xl'
fullScreen?: boolean
actions?: DialogAction[]
showCloseButton?: boolean
open?: boolean
defaultOpen?: boolean
onOpenChange?: (open: boolean) => void
dismissible?: boolean
trigger?: DialogPressSlotProps['children']
title?: React.ReactNode
description?: React.ReactNode
returnFocusRef?: RefObject<HostInstance | null>
footer?: React.ReactNode
```

**ModalBody**

**ModalClose**

**ModalContent**
```ts
size?: 'sm' | 'lg' | 'md' | 'full' | 'xl'
fullScreen?: boolean
showCloseButton?: boolean
closeLabel?: string
```

**ModalDescription**
```ts
role?: Role | 'paragraph'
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

**ModalFooter**

**ModalHeader**

**ModalTitle**
```ts
level?: 1 | 2 | 3 | 4
size?: 'sm' | 'lg' | 'md' | 'xs' | 'xl' | '2xl' | '3xl' | 'display' | 'hero'
role?: Role | 'paragraph'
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

**ModalTrigger**

Import these types from `patine-ui`, not from this path: DialogAction, ThemeColor.

Types
```ts
interface DialogAction extends Omit<ButtonProps, 'children'> { label: string }
type ThemeColor = 'outline' | 'success' | 'text' | 'hover' | 'background' | 'surface' | 'sheet' | 'fill' | 'textSecondary' | 'textDisabled' | 'primary' | 'onPrimary' | 'primaryText' | 'primaryMuted' | 'border' | 'backdrop' | 'indicator' | 'handle' | 'ripple' | 'danger' | 'onDanger' | 'warning' | 'media' | 'onMedia' | 'scrim' | 'knob' | 'rating' | 'fillDivider' | 'onMediaMuted' | 'mediaTrack';
```
