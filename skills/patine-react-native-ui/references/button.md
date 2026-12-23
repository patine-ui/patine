<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/button

**Button**
```ts
href?: string
external?: boolean
variant?: 'default' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'link'
size?: 'default' | 'sm' | 'lg' | 'icon' | 'icon-sm' | 'icon-lg'
loading?: boolean
status?: 'idle' | 'pending' | 'success' | 'error'
statusLabels?: Partial<Record<Exclude<ButtonStatus, 'idle'>, string>>
disabled?: boolean
startIcon?: React.ReactNode
endIcon?: React.ReactNode
feedback?: FeedbackEvent | false
```

**ButtonGroup**
```ts
variant?: 'default' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'link'
size?: 'default' | 'sm' | 'lg' | 'icon' | 'icon-sm' | 'icon-lg'
orientation?: 'horizontal' | 'vertical'
```

**CopyButton**
```ts
value: string
onCopy?: (value: string) => unknown
label?: string
copiedLabel?: string
timeout?: number
variant?: 'default' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'link'
size?: 'default' | 'sm' | 'lg' | 'icon' | 'icon-sm' | 'icon-lg'
```

**Fab**
```ts
icon?: React.ReactNode | ((info: { color: string }) => React.ReactNode)
label?: string
size?: 'sm' | 'lg' | 'md'
placement?: 'bottomEnd' | 'bottomStart' | 'bottomCenter'
offset?: number
```

**Link**
```ts
color?: 'outline' | 'success' | 'text' | 'hover' | 'background' | 'surface' | 'sheet' | 'fill' | 'textSecondary' | 'textDisabled' | 'primary' | 'onPrimary' | 'primaryText' | 'primaryMuted' | 'border' | 'backdrop' | 'indicator' | 'handle' | 'ripple' | 'danger' | 'onDanger' | 'warning' | 'media' | 'onMedia' | 'scrim' | 'knob' | 'rating' | 'fillDivider' | 'onMediaMuted' | 'mediaTrack'
href?: string
onPress?: (event: GestureResponderEvent) => void
external?: boolean
underline?: 'none' | 'always' | 'hover'
disabled?: boolean
size?: 'sm' | 'lg' | 'md' | 'xs' | 'xl' | '2xl' | '3xl' | 'display' | 'hero'
weight?: 'regular' | 'medium' | 'semibold' | 'bold'
font?: 'heading' | 'body' | 'display' | 'numeric' | 'mono'
```

**ToggleButton**
```ts
pressed?: boolean
defaultPressed?: boolean
onPressedChange?: (pressed: boolean) => void
variant?: 'default' | 'outline'
onPress?: ButtonProps['onPress']
disabled?: boolean
feedback?: FeedbackEvent | false
size?: 'default' | 'sm' | 'lg' | 'icon' | 'icon-sm' | 'icon-lg'
startIcon?: React.ReactNode
endIcon?: React.ReactNode
href?: string
external?: boolean
```

**ToggleGroup**
```ts
type: 'single' | 'multiple'
value?: string | null | readonly string[]
defaultValue?: string | null | readonly string[]
onValueChange?: (value: string | null) => void | (value: string[]) => void
items?: ReadonlyArray<ToggleGroupItemData>
variant?: 'default' | 'outline'
size?: 'default' | 'sm' | 'lg' | 'icon' | 'icon-sm' | 'icon-lg'
attached?: boolean
orientation?: 'horizontal' | 'vertical'
disabled?: boolean
```

**ToggleGroupItem**
```ts
value: string
disabled?: boolean
onPress?: ButtonProps['onPress']
feedback?: FeedbackEvent | false
variant?: 'default' | 'outline'
size?: 'default' | 'sm' | 'lg' | 'icon' | 'icon-sm' | 'icon-lg'
startIcon?: React.ReactNode
endIcon?: React.ReactNode
href?: string
external?: boolean
```

Types
```ts
type FeedbackEvent = 'press' | 'tick' | 'detent' | 'on' | 'off' | 'select' | 'pop' | 'lift' | 'drop' | 'dismiss' | 'delete' | 'send' | 'success' | 'error';
interface ToggleGroupItemData<T extends string = string> { value: T; label?: React.ReactNode; icon?: React.ReactNode; 'aria-label'?: string; disabled?: boolean }
```
