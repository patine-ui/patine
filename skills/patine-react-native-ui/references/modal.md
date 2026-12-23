<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/modal

**Drawer**
```ts
side?: 'end' | 'start'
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
footer?: React.ReactNode
```

**DrawerBody**

**DrawerClose**

**DrawerContent**
```ts
side?: 'end' | 'start'
size?: 'sm' | 'lg' | 'md' | 'full' | 'xl'
showCloseButton?: boolean
closeLabel?: string
```

**DrawerDescription**
```ts
size?: 'display' | 'sm' | 'lg' | 'md' | 'xs' | 'xl' | '2xl' | '3xl' | 'hero'
weight?: 'regular' | 'medium' | 'semibold' | 'bold'
font?: 'display' | 'heading' | 'body' | 'numeric' | 'mono'
color?: ThemeColor
```

**DrawerFooter**

**DrawerHeader**

**DrawerTitle**
```ts
level?: 1 | 2 | 3 | 4
size?: 'display' | 'sm' | 'lg' | 'md' | 'xs' | 'xl' | '2xl' | '3xl' | 'hero'
color?: ThemeColor
weight?: 'regular' | 'medium' | 'semibold' | 'bold'
font?: 'display' | 'heading' | 'body' | 'numeric' | 'mono'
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
size?: 'display' | 'sm' | 'lg' | 'md' | 'xs' | 'xl' | '2xl' | '3xl' | 'hero'
weight?: 'regular' | 'medium' | 'semibold' | 'bold'
font?: 'display' | 'heading' | 'body' | 'numeric' | 'mono'
color?: ThemeColor
```

**ModalFooter**

**ModalHeader**

**ModalTitle**
```ts
level?: 1 | 2 | 3 | 4
size?: 'display' | 'sm' | 'lg' | 'md' | 'xs' | 'xl' | '2xl' | '3xl' | 'hero'
color?: ThemeColor
weight?: 'regular' | 'medium' | 'semibold' | 'bold'
font?: 'display' | 'heading' | 'body' | 'numeric' | 'mono'
```

**ModalTrigger**

Import these types from `patine-ui`, not from this path: DialogAction, ThemeColor.

Types
```ts
interface DialogAction extends Omit<ButtonProps, 'children'> { label: string }
type ThemeColor = 'fill' | 'hover' | 'outline' | 'success' | 'text' | 'background' | 'surface' | 'sheet' | 'textSecondary' | 'textDisabled' | 'primary' | 'onPrimary' | 'primaryText' | 'primaryMuted' | 'border' | 'backdrop' | 'indicator' | 'handle' | 'ripple' | 'danger' | 'onDanger' | 'warning' | 'media' | 'onMedia' | 'scrim' | 'knob' | 'rating' | 'fillDivider' | 'onMediaMuted' | 'mediaTrack';
```
