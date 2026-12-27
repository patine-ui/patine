<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/tags

**TagInput**
```ts
value?: string[]
defaultValue?: string[]
onValueChange?: (tags: string[]) => void
separators?: readonly string[]
max?: number
validate?: (tag: string) => string | undefined
suggestions?: readonly string[]
wrap?: boolean
addOnBlur?: boolean
labels?: Partial<TagInputLabels>
disabled?: boolean
error?: FieldError
endIcon?: React.ReactNode
label?: React.ReactNode
helperText?: string
required?: boolean
readOnly?: boolean
```

Import these types from their own path:
```ts
import type { FieldError } from 'patine-ui/sheet';
```

Types
```ts
type FieldError = string | boolean;
```
