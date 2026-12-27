<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/language

**LanguagePicker**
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
languages?: ReadonlyArray<LanguageCode>
exclude?: ReadonlyArray<LanguageCode>
preferred?: ReadonlyArray<LanguageCode>
locale?: Locale
showFlag?: boolean
flags?: Partial<Record<LanguageCode, CountryCode>>
preferredLabel?: string
allLanguagesLabel?: string
maxSelected?: number
```

Functions
```ts
getAllLanguages: () => Language[]
getLanguage: (code: string) => Language | undefined
getLanguageName: (language: Language, locale?: string | undefined) => string
isRtlLanguage: (code: string) => boolean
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
type LanguageCode = 'id' | 'af' | 'am' | 'ar' | 'az' | 'be' | 'bg' | 'bn' | 'bs' | 'ca' | 'cs' | 'cy' | 'da' | 'de' | 'el' | 'en' | 'es' | 'et' | 'eu' | 'fa' | 'fi' | 'fil' | 'fr' | 'ga' | 'gl' | 'gu' | 'ha' | 'he' | 'hi' | 'hr' | 'hu' | 'hy' | 'ig' | 'is' | 'it' | 'ja' | 'jv' | 'ka' | 'kk' | 'km' | 'kn' | 'ko' | 'ku' | 'ky' | 'lo' | 'lt' | 'lv' | 'mk' | 'ml' | 'mn' | 'mr' | 'ms' | 'mt' | 'my' | 'nb' | 'ne' | 'nl' | 'pa' | 'pl' | 'ps' | 'pt-BR' | 'pt-PT' | 'ro' | 'ru' | 'si' | 'sk' | 'sl' | 'so' | 'sq' | 'sr' | 'sv' | 'sw' | 'ta' | 'te' | 'th' | 'tr' | 'uk' | 'ur' | 'uz' | 'vi' | 'xh' | 'yi' | 'yo' | 'zh-Hans' | 'zh-Hant' | 'zu';
interface Language { code: LanguageCode; name: string; nativeName: string; country: CountryCode; rtl: boolean }
```
