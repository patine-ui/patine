<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/accordion

**Accordion**
```ts
type?: 'single' | 'multiple'
value?: string | string[]
defaultValue?: string | string[]
onValueChange?: (value: string) => void | (value: string[]) => void
collapsible?: boolean
disabled?: boolean
items?: AccordionListItem[]
```

**AccordionContent**

**AccordionItem**
```ts
value: string
disabled?: boolean
```

**AccordionTrigger**
```ts
icon?: React.ReactNode
renderIcon?: (state: { open: boolean }) => React.ReactNode
iconPosition?: 'none' | 'start' | 'end'
rotation?: DisclosureRotation | false
```

Import these types from their own path:
```ts
import type { DisclosureRotation } from 'patine-ui/collapsible';
```

Types
```ts
interface AccordionListItem { value?: string; title: React.ReactNode; content: React.ReactNode; disabled?: boolean }
interface DisclosureRotation { closed: number; open: number }
```
