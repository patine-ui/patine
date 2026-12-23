<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/action

**ActionSheet**
```ts
actions: ActionSheetAction[]
trigger?: BottomSheetProps['trigger']
title?: string
message?: string
cancelLabel?: string
showCancel?: boolean
presentation?: 'auto' | 'bottomSheet' | 'modal'
sheetProps?: Partial<Omit<BottomSheetProps, 'open' | 'defaultOpen' | 'onOpenChange' | 'trigger' | 'children'>>
open?: boolean
defaultOpen?: boolean
onOpenChange?: (open: boolean) => void
```

**DropdownMenu**
```ts
actions: DropdownMenuAction[]
title?: string
align?: 'end' | 'start' | 'auto'
width?: number
presentation?: 'menu' | 'sheet'
openOnLongPress?: boolean
disabled?: boolean
'aria-label'?: string
open?: boolean
defaultOpen?: boolean
onOpenChange?: (open: boolean) => void
```

Functions
```ts
useActionSheet: () => ActionSheetController
```

Types
```ts
interface ActionSheetAction { label: string; onPress?: () => void; description?: string; icon?: React.ReactNode; selected?: boolean; checked?: boolean; onCheckedChange?: (checked: boolean) => void; keepOpen?: boolean; actions?: ActionSheetAction[]; shortcut?: string; separator?: boolean; destructive?: boolean; disabled?: boolean; group?: string; testID?: string }
type DropdownMenuAction = ActionSheetAction;
interface ActionSheetController { show: (options: ActionSheetOptions) => void; hide: () => void; actionSheet: React.ReactElement | null }
type ActionSheetOptions = Omit<ActionSheetProps, 'open' | 'defaultOpen' | 'trigger'>;
```
