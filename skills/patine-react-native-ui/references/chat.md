<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/chat

**MessageBubble**
```ts
from?: 'me' | 'them'
variant?: 'bubble' | 'plain'
streaming?: boolean
name?: string
meta?: React.ReactNode
appear?: boolean
```

**ChatComposer**
```ts
onSend: (text: string) => void
value?: string
defaultValue?: string
onValueChange?: (text: string) => void
placeholder?: string
disabled?: boolean
sending?: boolean
onStop?: () => void
leading?: React.ReactNode
maxRows?: number
labels?: Partial<ChatComposerLabels>
```

**ChatStatus**
```ts
title: string
description?: string
```

**ChatThread**
```ts
follow?: boolean
```
