<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/card

**Card**
```ts
shadow?: 'sm' | 'lg' | 'none' | 'md' | 'xs' | 'xl'
bloom?: boolean
onPress?: (event: GestureResponderEvent) => void
href?: string
external?: boolean
onLongPress?: (event: GestureResponderEvent) => void
interactive?: boolean
disabled?: boolean
title?: React.ReactNode
description?: React.ReactNode
footer?: React.ReactNode
action?: React.ReactNode
```

**CardAction**

**CardContent**

**CardDescription**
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

**CardFooter**

**CardHeader**

**CardTitle**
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

Import these types from `patine-ui`, not from this path: ThemeColor.

Types
```ts
type ThemeColor = 'outline' | 'success' | 'text' | 'hover' | 'background' | 'surface' | 'sheet' | 'fill' | 'textSecondary' | 'textDisabled' | 'primary' | 'onPrimary' | 'primaryText' | 'primaryMuted' | 'border' | 'backdrop' | 'indicator' | 'handle' | 'ripple' | 'danger' | 'onDanger' | 'warning' | 'media' | 'onMedia' | 'scrim' | 'knob' | 'rating' | 'fillDivider' | 'onMediaMuted' | 'mediaTrack';
```
