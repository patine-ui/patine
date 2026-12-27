<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/timezone

**TimeZonePicker**
```ts
disabled?: boolean
error?: FieldError
label?: string
presentation?: 'auto' | 'bottomSheet' | 'modal' | 'dropdown' | 'inline'
value?: T | null | T[]
sheet?: Partial<Omit<SheetChromeProps, 'open' | 'onOpenChange' | 'theme' | 'presentation'>>
multiple?: false | true
open?: boolean
onOpenChange?: (open: boolean) => void
defaultValue?: T | null | T[]
onValueChange?: (value: NoInferValue<T> | Empty, option: SelectOption<T> | Empty) => void | (value: NoInferValue<T>[], options: SelectOption<T>[]) => void
placeholder?: string
defaultOpen?: boolean
emptyText?: string
clearable?: boolean
renderTrigger?: (info: SelectTriggerInfo<T>) => React.ReactNode
renderChevron?: (info: SelectChevronInfo) => React.ReactNode
helperText?: string
required?: boolean
searchable?: boolean
searchPlaceholder?: string
filterOption?: (option: SelectOption<T>, query: string) => boolean
onCreate?: (text: string) => SelectOption<T> | void
createLabel?: (text: string) => string
renderOption?: (info: SelectRenderOptionInfo<T>) => React.ReactNode
renderGroupHeader?: (group: string, theme: Theme) => React.ReactNode
showCheckmarks?: boolean
listHeight?: number
autoFocusSearch?: boolean
chips?: boolean
closeOnSelect?: boolean
sheetTitle?: string
timeZones?: ReadonlyArray<string>
preferred?: ReadonlyArray<string>
preferredLabel?: string
allTimeZonesLabel?: string
locale?: Locale
date?: Date
maxSelected?: number
```

Functions
```ts
formatGmtOffset: (minutes: number) => string
getAllTimeZones: () => TimeZone[]
getDeviceTimeZone: () => string | undefined
getTimeZone: (id: string) => TimeZone | undefined
getTimeZoneName: (id: string, locale?: string | undefined, date?: Date) => string | undefined
getTimeZoneOffset: (id: string, date?: Date) => number | null
normalizeTimeZone: (id: string) => string
```

Import these types from their own path:
```ts
import type { SelectOption, SelectTriggerInfo, SelectChevronInfo, SelectRenderOptionInfo } from 'patine-ui/select';
import type { FieldError, ChevronInfo } from 'patine-ui/sheet';
```

Types
```ts
type FieldError = string | boolean;
interface SelectOption<T> { label: string; value: T; description?: string; disabled?: boolean; icon?: React.ReactNode; group?: string; keywords?: string[] }
interface SelectTriggerInfo<T> { open: () => void; selected: SelectOption<T>[]; disabled: boolean; error?: FieldError }
type SelectChevronInfo = ChevronInfo;
interface ChevronInfo { open: boolean; theme: Theme }
interface SelectRenderOptionInfo<T> { option: SelectOption<T>; selected: boolean; disabled: boolean; theme: Theme }
interface TimeZone { id: string; alias?: string; city: string; region: string }
```
