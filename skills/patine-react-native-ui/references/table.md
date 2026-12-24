<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/table

**Table**
```ts
columns: ReadonlyArray<TableColumn<T>>
data: ReadonlyArray<T>
keyExtractor?: (row: T, index: number) => string
groupBy?: (row: T) => string
onRowPress?: (row: T, index: number) => void
caption?: React.ReactNode
striped?: boolean
sort?: TableSort | null
defaultSort?: TableSort | null
onSortChange?: (sort: TableSort | null) => void
manualSort?: boolean
selectable?: boolean
selectedKeys?: readonly string[]
defaultSelectedKeys?: readonly string[]
onSelectedKeysChange?: (keys: string[]) => void
loading?: boolean
maxHeight?: number
emptyText?: React.ReactNode
minWidth?: number
```

Functions
```ts
compareValues: (a: unknown, b: unknown) => number
sortRows: <T>(rows: readonly T[], columns: readonly TableColumn<T>[], sort: TableSort | null | undefined) => T[]
```

Types
```ts
interface TableColumn<T> { key: string; title: string; align?: TableAlign; width?: number; flex?: number; accessor?: (row: T) => string | number | null | undefined; render?: (row: T, index: number) => React.ReactNode; rowHeader?: boolean; sortable?: boolean; footer?: React.ReactNode | ((rows: readonly T[]) => React.ReactNode) }
type TableAlign = 'start' | 'center' | 'end';
interface TableSort { key: string; direction: SortDirection }
type SortDirection = 'asc' | 'desc';
```
