<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/combobox

**Combobox**
```ts
options: ReadonlyArray<SelectOption<T>>
value?: T | null
defaultValue?: T | null
onValueChange?: (value: NoInferValue<T> | null, option: SelectOption<T> | null) => void
onInputChange?: (text: string) => void
filterOption?: (option: SelectOption<T>, query: string) => boolean
isEqual?: (a: T, b: T) => boolean
emptyText?: string
disabled?: boolean
error?: FieldError
startIcon?: React.ReactNode
endIcon?: React.ReactNode
label?: React.ReactNode
name?: string
labels?: Partial<TextFieldLabels>
required?: boolean
clearable?: boolean
helperText?: string
readOnly?: boolean
prefix?: string
suffix?: string
```

Import these types from `patine-ui`, not from this path: SelectOption, FieldError.

Types
```ts
interface SelectOption<T> { label: string; value: T; description?: string; disabled?: boolean; icon?: React.ReactNode; group?: string; keywords?: string[] }
type FieldError = string | boolean;
```
