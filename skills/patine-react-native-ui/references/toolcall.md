<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/toolcall

**ToolCall**
```ts
name: string
args?: string
icon?: React.ReactNode
status?: 'error' | 'waiting' | 'running' | 'done'
result?: React.ReactNode
meta?: string
open?: boolean
defaultOpen?: boolean
onOpenChange?: (open: boolean) => void
labels?: Partial<ToolCallLabels>
```
