<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/card

**Card**
```ts
shadow?: 'none' | 'sm' | 'lg' | 'md' | 'xs' | 'xl'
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
size?: 'display' | 'sm' | 'lg' | 'md' | 'xs' | 'xl' | '2xl' | '3xl' | 'hero'
weight?: 'regular' | 'medium' | 'semibold' | 'bold'
font?: 'display' | 'heading' | 'body' | 'numeric' | 'mono'
color?: ThemeColor
```

**CardFooter**

**CardHeader**

**CardTitle**
```ts
level?: 1 | 2 | 3 | 4
size?: 'display' | 'sm' | 'lg' | 'md' | 'xs' | 'xl' | '2xl' | '3xl' | 'hero'
color?: ThemeColor
weight?: 'regular' | 'medium' | 'semibold' | 'bold'
font?: 'display' | 'heading' | 'body' | 'numeric' | 'mono'
```

Import these types from `patine-ui`, not from this path: ThemeColor.

Types
```ts
type ThemeColor = 'fill' | 'hover' | 'outline' | 'success' | 'text' | 'background' | 'surface' | 'sheet' | 'textSecondary' | 'textDisabled' | 'primary' | 'onPrimary' | 'primaryText' | 'primaryMuted' | 'border' | 'backdrop' | 'indicator' | 'handle' | 'ripple' | 'danger' | 'onDanger' | 'warning' | 'media' | 'onMedia' | 'scrim' | 'knob' | 'rating' | 'fillDivider' | 'onMediaMuted' | 'mediaTrack';
```
