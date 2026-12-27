<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/odometer

**Odometer**
```ts
value: number
size?: TextSize | number
format?: (value: number) => string
'aria-label'?: string
weight?: 'regular' | 'medium' | 'semibold' | 'bold'
color?: ThemeColor
```

Import these types from their own path:
```ts
import type { TextSize } from 'patine-ui/core';
import type { ThemeColor } from 'patine-ui/text';
```

Types
```ts
type TextSize = 'sm' | 'lg' | 'md' | 'xs' | 'xl' | '2xl' | '3xl' | 'display' | 'hero';
type ThemeColor = 'outline' | 'success' | 'text' | 'hover' | 'background' | 'surface' | 'sheet' | 'fill' | 'textSecondary' | 'textDisabled' | 'primary' | 'onPrimary' | 'primaryText' | 'primaryMuted' | 'border' | 'backdrop' | 'indicator' | 'handle' | 'ripple' | 'danger' | 'onDanger' | 'warning' | 'media' | 'onMedia' | 'scrim' | 'knob' | 'rating' | 'fillDivider' | 'onMediaMuted' | 'mediaTrack';
```
