<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/completion

**Completion**
```ts
status: 'idle' | 'pending' | 'success' | 'error'
statusLabels?: ButtonProps['statusLabels']
size?: CompletionSize | number
onDone?: (status: Ended) => void
```

Types
```ts
type CompletionSize = 'sm' | 'lg' | 'md';
type Ended = 'success' | 'error';
```
