<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/pagination

**Pagination**
```ts
pageCount: number
page?: number
defaultPage?: number
onPageChange?: (page: number) => void
siblingCount?: number
boundaryCount?: number
variant?: 'numbers' | 'compact'
iconOnly?: boolean
disabled?: boolean
labels?: Partial<PaginationLabels>
```

Functions
```ts
getPageItems: (page: number, count: number, siblings?: number, boundaries?: number) => PageItem[]
```

Types
```ts
type PageItem = number | 'start-ellipsis' | 'end-ellipsis';
```
