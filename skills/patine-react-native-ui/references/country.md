<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/country

**CountryPicker**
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
countries?: ReadonlyArray<CountryCode>
exclude?: ReadonlyArray<CountryCode>
preferred?: ReadonlyArray<CountryCode>
locale?: Locale
showDialCode?: boolean
preferredLabel?: string
allCountriesLabel?: string
maxSelected?: number
```

**PhoneField**
```ts
value?: string
defaultValue?: string
onValueChange?: (value: string, details: PhoneDetails) => void
country?: CountryCode
defaultCountry?: CountryCode
onCountryChange?: (country: CountryCode) => void
label?: string
placeholder?: string
disabled?: boolean
presentation?: 'auto' | 'bottomSheet' | 'modal' | 'dropdown' | 'inline'
countrySheetTitle?: string
sheet?: CountryPickerProps['sheet']
error?: FieldError
helperText?: string
required?: boolean
locale?: Locale
countries?: ReadonlyArray<CountryCode>
exclude?: ReadonlyArray<CountryCode>
preferred?: ReadonlyArray<CountryCode>
preferredLabel?: string
allCountriesLabel?: string
```

Functions
```ts
formatNationalNumber: (nationalNumber: string, code: CountryCode) => string
getAllCountries: () => Country[]
getCountry: (code: string) => Country | undefined
getCountryFlag: (code: string) => string
isValidPhone: (nationalNumber: string, code: CountryCode) => boolean
parsePhone: (international: string, current?: CountryCode | undefined) => ParsedPhone
toE164: (nationalNumber: string, code: CountryCode) => string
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
interface PhoneDetails { country: CountryCode; nationalNumber: string; valid: boolean }
interface Country { code: CountryCode; name: string; nativeName?: string; dialCode: string; flag: string; keywords: string[] }
interface ParsedPhone { country?: CountryCode; nationalNumber: string }
```
