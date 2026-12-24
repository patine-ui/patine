<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/progress

**Spinner**
```ts
color?: keyof Theme['colors']
delay?: number
'aria-label'?: string
```

**Progress**
```ts
label?: React.ReactNode
height?: number
value?: number | null
max?: number
showValue?: boolean
formatValue?: (value: number, max: number) => string
showCompletion?: boolean
status?: 'idle' | 'pending' | 'success' | 'error'
statusLabels?: CompletionProps['statusLabels']
```

**ProgressCircle**
```ts
size?: number
thickness?: number
color?: keyof Theme['colors']
value?: number | null
max?: number
showValue?: boolean
formatValue?: (value: number, max: number) => string
showCompletion?: boolean
status?: 'idle' | 'pending' | 'success' | 'error'
statusLabels?: CompletionProps['statusLabels']
```
