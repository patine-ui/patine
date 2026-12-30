<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/textfield

**SearchField**
```ts
value?: string
defaultValue?: string
onValueChange?: (text: string) => void
onSubmit?: (text: string) => void
onCancel?: () => void
placeholder?: string
disabled?: boolean
labels?: Partial<SearchFieldLabels>
name?: string
```

**TextArea**
```ts
rows?: number
minRows?: number
maxRows?: number
onSubmit?: (text: string) => void
label?: React.ReactNode
value?: string
defaultValue?: string
onValueChange?: (text: string) => void
disabled?: boolean
readOnly?: boolean
startIcon?: React.ReactNode
endIcon?: React.ReactNode
prefix?: string
suffix?: string
clearable?: boolean
showCount?: boolean
labels?: Partial<TextFieldLabels>
error?: FieldError
helperText?: string
required?: boolean
name?: string
```

**TextField**
```ts
secureTextEntry?: boolean
passwordToggle?: boolean
label?: React.ReactNode
value?: string
defaultValue?: string
onValueChange?: (text: string) => void
disabled?: boolean
readOnly?: boolean
startIcon?: React.ReactNode
endIcon?: React.ReactNode
prefix?: string
suffix?: string
clearable?: boolean
showCount?: boolean
labels?: Partial<TextFieldLabels>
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
