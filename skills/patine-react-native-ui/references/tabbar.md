<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/tabbar

**BottomTabBar**
```ts
items: ReadonlyArray<TabBarItem<T>>
value?: T
defaultValue?: T
onValueChange?: (value: T) => void
bottomInset?: number
'aria-label'?: string
```

**NavigationRail**
```ts
items: ReadonlyArray<TabBarItem<T>>
header?: React.ReactNode
topInset?: number
'aria-label'?: string
value?: T
defaultValue?: T
onValueChange?: (value: T) => void
```

Types
```ts
interface TabBarItem<T extends string = string> { value: T; label: string; icon?: React.ReactNode | ((info: TabBarIconInfo) => React.ReactNode); badge?: number | boolean; disabled?: boolean; href?: string; external?: boolean }
interface TabBarIconInfo { selected: boolean; color: string }
```
