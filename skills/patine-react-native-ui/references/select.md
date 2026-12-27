<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/select

**Select**
```ts
loading?: boolean
emptyText?: string
options?: ReadonlyArray<SelectOption<T>>
isEqual?: (a: T, b: T) => boolean
searchable?: boolean
searchPlaceholder?: string
filterOption?: (option: SelectOption<T>, query: string) => boolean
loadOptions?: (query: string) => Promise<ReadonlyArray<SelectOption<T>>>
onSearchChange?: (query: string) => void
searchDebounce?: number
onCreate?: (text: string) => SelectOption<T> | void
createLabel?: (text: string) => string
onEndReached?: () => void
searchPrompt?: string
loadingText?: string
renderLoading?: (theme: Theme) => React.ReactNode
renderOption?: (info: SelectRenderOptionInfo<T>) => React.ReactNode
renderGroupHeader?: (group: string, theme: Theme) => React.ReactNode
showCheckmarks?: boolean
listHeight?: number
autoFocusSearch?: boolean
multiple?: false | true
value?: T | null | T[]
defaultValue?: T | null | T[]
onValueChange?: (value: NoInferValue<T> | Empty, option: SelectOption<T> | Empty) => void | (value: NoInferValue<T>[], options: SelectOption<T>[]) => void
error?: FieldError
helperText?: string
required?: boolean
open?: boolean
defaultOpen?: boolean
onOpenChange?: (open: boolean) => void
placeholder?: string
label?: string
disabled?: boolean
clearable?: boolean
chips?: boolean
closeOnSelect?: boolean
renderChevron?: (info: SelectChevronInfo) => React.ReactNode
renderTrigger?: (info: SelectTriggerInfo<T>) => React.ReactNode
sheetTitle?: string
presentation?: 'auto' | 'bottomSheet' | 'modal' | 'dropdown' | 'inline'
sheet?: Partial<Omit<SheetChromeProps, 'open' | 'onOpenChange' | 'theme' | 'presentation'>>
maxSelected?: number
```

**SelectList**
```ts
options?: ReadonlyArray<SelectOption<T>>
searchable?: boolean
searchPlaceholder?: string
query?: string
filterOption?: (option: SelectOption<T>, query: string) => boolean
loadOptions?: (query: string) => Promise<ReadonlyArray<SelectOption<T>>>
onSearchChange?: (query: string) => void
searchDebounce?: number
onCreate?: (text: string) => SelectOption<T> | void
createLabel?: (text: string) => string
onEndReached?: () => void
loading?: boolean
searchPrompt?: string
loadingText?: string
renderLoading?: (theme: Theme) => React.ReactNode
renderOption?: (info: SelectRenderOptionInfo<T>) => React.ReactNode
renderGroupHeader?: (group: string, theme: Theme) => React.ReactNode
emptyText?: string
showCheckmarks?: boolean
isEqual?: (a: T, b: T) => boolean
listHeight?: number
autoFocusSearch?: boolean
'aria-label'?: string
multiple?: false | true
value?: T | null | T[]
defaultValue?: T | null | T[]
onValueChange?: (value: NoInferValue<T> | Empty, option: SelectOption<T> | Empty) => void | (value: NoInferValue<T>[], options: SelectOption<T>[]) => void
maxSelected?: number
```

Functions
```ts
defaultFilter: <T>(option: SelectOption<T>, query: string) => boolean
```

Import these types from their own path:
```ts
import type { FieldError, ChevronInfo } from 'patine-ui/sheet';
```

Types
```ts
interface SelectOption<T> { label: string; value: T; description?: string; disabled?: boolean; icon?: React.ReactNode; group?: string; keywords?: string[] }
interface SelectRenderOptionInfo<T> { option: SelectOption<T>; selected: boolean; disabled: boolean; theme: Theme }
type FieldError = string | boolean;
type SelectChevronInfo = ChevronInfo;
interface ChevronInfo { open: boolean; theme: Theme }
interface SelectTriggerInfo<T> { open: () => void; selected: SelectOption<T>[]; disabled: boolean; error?: FieldError }
```
