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
labels?: Partial<TextFieldLabels>
clearable?: boolean
helperText?: string
required?: boolean
readOnly?: boolean
prefix?: string
suffix?: string
```

Import these types from their own path:
```ts
import type { SelectOption } from 'patine-ui/select';
import type { FieldError } from 'patine-ui/sheet';
```

Types
```ts
interface SelectOption<T> { label: string; value: T; description?: string; disabled?: boolean; icon?: React.ReactNode; group?: string; keywords?: string[] }
type FieldError = string | boolean;
```
