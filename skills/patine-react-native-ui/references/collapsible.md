<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/collapsible

**DisclosureIcon**
```ts
open: boolean
defaultRotation: DisclosureRotation
hover?: SharedValue<number>
icon?: React.ReactNode
renderIcon?: (state: { open: boolean }) => React.ReactNode
rotation?: DisclosureRotation | false
```

**Collapsible**
```ts
open?: boolean
defaultOpen?: boolean
onOpenChange?: (open: boolean) => void
disabled?: boolean
trigger?: React.ReactNode
```

**CollapsibleContent**

**CollapsibleTrigger**
```ts
asChild?: boolean
icon?: React.ReactNode
renderIcon?: (state: { open: boolean }) => React.ReactNode
iconPosition?: 'none' | 'start' | 'end'
rotation?: DisclosureRotation | false
```

Types
```ts
interface DisclosureRotation { closed: number; open: number }
```
