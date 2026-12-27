<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/appshell

**AppShell**
```ts
nav: AppShellNav<T>
value?: T
defaultValue?: T
onValueChange?: (value: T) => void
collapsed?: boolean
defaultCollapsed?: boolean
onCollapsedChange?: (collapsed: boolean) => void
open?: boolean
defaultOpen?: boolean
onOpenChange?: (open: boolean) => void
collapsible?: 'icon' | 'none' | 'offcanvas'
side?: 'start' | 'end'
sidebarHeader?: AppShellEnd
sidebarFooter?: AppShellEnd
sidebar?: React.ReactNode
action?: AppShellAction
tabBar?: 'bar' | 'none' | ((props: AppShellBarProps<T>) => React.ReactNode)
hideNavigation?: boolean | 'bar'
form?: 'bar' | 'rail' | 'sidebar'
defaultForm?: 'bar' | 'rail' | 'sidebar'
breakpoints?: AppShellBreakpoints
persist?: string | AppShellStorage
shortcut?: string | false
insets?: AppShellInsets
'aria-label'?: string
```

**AppShellAccount**
```ts
name: string
avatar?: string | ImageSourcePropType
description?: string
items?: ActionSheetAction[]
onPress?: () => void
```

**AppShellBrand**
```ts
mark: React.ReactNode
title: string
subtitle?: string
```

**AppShellHeader**
```ts
title?: string
subtitle?: string
breadcrumbs?: ReadonlyArray<BreadcrumbItem>
actions?: React.ReactNode
onBack?: () => void
size?: 'default' | 'large'
```

**AppShellTrigger**

**Sidebar**

**SidebarContent**

**SidebarFooter**

**SidebarGroup**
```ts
icon?: AppShellIcon
label?: string
defaultOpen?: boolean
collapsible?: boolean
```

**SidebarGroupLabel**
```ts
open?: boolean
onPress?: () => void
controls?: string
```

**SidebarHeader**

**SidebarInset**

**SidebarMenu**

**SidebarMenuItem**
```ts
label: string
value: T
onPress?: () => void
defaultOpen?: boolean
disabled?: boolean
icon?: AppShellIcon
href?: string
external?: boolean
count?: number | string
badge?: number | boolean
```

**SidebarMenuSub**

Functions
```ts
useAppShell: () => AppShellLayout & AppShellState
useAppShellLayout: () => AppShellLayout
```

Import these types from their own path:
```ts
import type { ActionSheetAction } from 'patine-ui/action';
import type { BreadcrumbItem } from 'patine-ui/breadcrumbs';
```

Types
```ts
type AppShellNav<T extends string = string> = ReadonlyArray<AppShellItem<T> | AppShellGroup<T>>;
interface AppShellItem<T extends string = string> { value: T; label: string; icon?: AppShellIcon; badge?: number | boolean; count?: number | string; href?: string; external?: boolean; disabled?: boolean; items?: ReadonlyArray<AppShellItem<T>>; defaultOpen?: boolean }
type AppShellIcon = React.ReactNode | ((info: AppShellIconInfo) => React.ReactNode);
interface AppShellIconInfo { selected: boolean; color: string; size: number }
interface AppShellGroup<T extends string = string> { label?: string; icon?: AppShellIcon; items: ReadonlyArray<AppShellItem<T>>; collapsible?: boolean; defaultOpen?: boolean; placement?: 'start' | 'end' }
type AppShellEnd = React.ReactNode | ((info: { collapsed: boolean }) => React.ReactNode);
interface AppShellAction { icon?: AppShellIcon; label: string; onPress: () => void; disabled?: boolean }
interface AppShellBreakpoints { rail: number; sidebar: number }
interface AppShellStorage { get: () => boolean | undefined; set: (collapsed: boolean) => void }
interface AppShellInsets { top?: number; bottom?: number; start?: number; end?: number }
interface ActionSheetAction { label: string; onPress?: () => void; description?: string; icon?: React.ReactNode; selected?: boolean; checked?: boolean; onCheckedChange?: (checked: boolean) => void; keepOpen?: boolean; actions?: ActionSheetAction[]; shortcut?: string; separator?: boolean; destructive?: boolean; disabled?: boolean; group?: string; testID?: string }
interface BreadcrumbItem { label: string; onPress?: () => void; icon?: React.ReactNode; href?: string; external?: boolean }
interface AppShellLayout { form: AppShellForm; contentWidth: number; insets: Required<AppShellInsets>; barSpace: number }
type AppShellForm = 'bar' | 'rail' | 'sidebar';
interface AppShellState { collapsed: boolean; setCollapsed: (collapsed: boolean) => void; open: boolean; setOpen: (open: boolean) => void; toggle: () => void }
```
