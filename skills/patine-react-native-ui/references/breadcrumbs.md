<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/breadcrumbs

**Breadcrumbs**
```ts
items: ReadonlyArray<BreadcrumbItem>
separator?: React.ReactNode
maxItems?: number
'aria-label'?: string
expandLabel?: string
```

Types
```ts
interface BreadcrumbItem { label: string; onPress?: () => void; icon?: React.ReactNode; href?: string; external?: boolean }
```
