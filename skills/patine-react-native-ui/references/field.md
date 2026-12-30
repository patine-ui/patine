<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/field

**NumberField**
```ts
value?: number | null
defaultValue?: number | null
onValueChange?: (value: number | null) => void
onValueChanging?: (value: number | null) => void
hideButtons?: boolean
formatValue?: (value: number) => string
stepLabels?: Partial<StepLabels>
min?: number
max?: number
step?: number
disabled?: boolean
error?: FieldError
startIcon?: React.ReactNode
endIcon?: React.ReactNode
label?: React.ReactNode
name?: string
labels?: Partial<TextFieldLabels>
required?: boolean
helperText?: string
showCount?: boolean
readOnly?: boolean
prefix?: string
suffix?: string
```

**Stepper**
```ts
value?: number
defaultValue?: number
onValueChange?: (value: number) => void
showValue?: boolean
formatValue?: (value: number) => string
lastStep?: StepperLastStep
'aria-label'?: string
disabled?: boolean
labels?: Partial<StepLabels>
min?: number
max?: number
step?: number
name?: string
```

Import these types from `patine-ui`, not from this path: FieldError.

Types
```ts
type FieldError = string | boolean;
interface StepperLastStep { icon?: ReactNode; label: string }
```
