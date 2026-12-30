<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/iconbutton

**IconButton**
```ts
'aria-label': string
variant?: 'default' | 'secondary' | 'outline' | 'ghost' | 'destructive'
size?: 'default' | 'sm' | 'lg'
shape?: 'square' | 'circle'
disabled?: boolean
feedback?: FeedbackEvent | false
loading?: boolean
status?: 'idle' | 'pending' | 'success' | 'error'
statusLabels?: Partial<Record<Exclude<ButtonStatus, 'idle'>, string>>
type?: 'button' | 'submit' | 'reset'
href?: string
external?: boolean
```

Import these types from `patine-ui`, not from this path: FeedbackEvent, ButtonStatus.

Types
```ts
type FeedbackEvent = 'press' | 'tick' | 'detent' | 'on' | 'off' | 'select' | 'stay' | 'pop' | 'lift' | 'drop' | 'dismiss' | 'delete' | 'send' | 'success' | 'error';
type ButtonStatus = 'idle' | 'pending' | 'success' | 'error';
```
