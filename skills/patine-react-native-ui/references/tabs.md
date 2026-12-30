<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/tabs

**Tabs**
```ts
value?: string
defaultValue?: string
onValueChange?: (value: string) => void
orientation?: 'horizontal' | 'vertical'
variant?: 'underline' | 'pills'
items?: TabsItem[]
forceMount?: boolean
```

**TabsContent**
```ts
value: string
forceMount?: boolean
```

**TabsGroupLabel**

**TabsList**

**TabsTrigger**
```ts
value: string
disabled?: boolean
icon?: React.ReactNode
```

Types
```ts
interface TabsItem { value: string; label: React.ReactNode; content: React.ReactNode; icon?: React.ReactNode; disabled?: boolean; group?: string }
```
