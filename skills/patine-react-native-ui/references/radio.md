<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/radio

**RadioGroup**
```ts
label?: string
variant?: 'default' | 'card'
value?: string
defaultValue?: string
onValueChange?: (value: string) => void
disabled?: boolean
orientation?: 'horizontal' | 'vertical'
options?: RadioGroupOption[]
error?: FieldError
helperText?: string
required?: boolean
```

**RadioGroupItem**
```ts
value: string
label?: React.ReactNode
description?: React.ReactNode
disabled?: boolean
```

Import these types from their own path:
```ts
import type { FieldError } from 'patine-ui/sheet';
```

Types
```ts
type RadioGroupOption = Pick<RadioGroupItemProps, 'value' | 'label' | 'description' | 'disabled'>;
type FieldError = string | boolean;
```
