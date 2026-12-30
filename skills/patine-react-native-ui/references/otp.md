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
variant?: 'boxes' | 'bare'
autoFocus?: boolean
disabled?: boolean
'aria-label'?: string
error?: FieldError
helperText?: string
required?: boolean
name?: string
```

Import these types from `patine-ui`, not from this path: FieldError.

Types
```ts
type FieldError = string | boolean;
```
