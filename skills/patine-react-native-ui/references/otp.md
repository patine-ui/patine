<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/otp

**InputOTP**
```ts
length?: number
value?: string
defaultValue?: string
onValueChange?: (code: string) => void
onComplete?: (code: string) => void
inputMode?: 'text' | 'numeric'
secureTextEntry?: boolean
autoFocus?: boolean
disabled?: boolean
'aria-label'?: string
error?: FieldError
helperText?: string
```

Import these types from their own path:
```ts
import type { FieldError } from 'patine-ui/sheet';
```

Types
```ts
type FieldError = string | boolean;
```
