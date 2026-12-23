<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/sortable

**SortableHandle**
```ts
'aria-label'?: string
```

**SortableList**
```ts
data: readonly T[]
keyExtractor: (item: T, index: number) => string
renderItem: (info: SortableRenderInfo<T>) => React.ReactNode
onReorder: (data: T[], move: { from: number; to: number }) => void
activation?: 'handle' | 'longPress'
getItemLabel?: (item: T) => string
disabled?: boolean
labels?: Partial<SortableLabels>
onDragStart?: (index: number) => void
```

Types
```ts
interface SortableRenderInfo<T> { item: T; index: number; isActive: boolean }
```
