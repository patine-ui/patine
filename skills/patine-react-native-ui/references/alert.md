<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/alert

**Alert**
```ts
variant?: 'default' | 'destructive' | 'success' | 'warning'
open?: boolean
icon?: React.ReactNode
live?: boolean
title?: React.ReactNode
description?: React.ReactNode
action?: React.ReactNode
```

**AlertDescription**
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

**AlertTitle**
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

Import these types from their own path:
```ts
import type { ThemeColor } from 'patine-ui/text';
```

Types
```ts
type ThemeColor = 'outline' | 'success' | 'text' | 'hover' | 'background' | 'surface' | 'sheet' | 'fill' | 'textSecondary' | 'textDisabled' | 'primary' | 'onPrimary' | 'primaryText' | 'primaryMuted' | 'border' | 'backdrop' | 'indicator' | 'handle' | 'ripple' | 'danger' | 'onDanger' | 'warning' | 'media' | 'onMedia' | 'scrim' | 'knob' | 'rating' | 'fillDivider' | 'onMediaMuted' | 'mediaTrack';
```
