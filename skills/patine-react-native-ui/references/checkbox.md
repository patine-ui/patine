<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/checkbox

**Checkbox**
```ts
checked?: CheckedState
defaultChecked?: boolean
onCheckedChange?: (checked: boolean) => void
label?: React.ReactNode
description?: React.ReactNode
controlPosition?: 'end' | 'start'
```

**CheckboxGroup**
```ts
options: ReadonlyArray<CheckboxGroupOption>
value?: readonly string[]
defaultValue?: readonly string[]
onValueChange?: (value: string[]) => void
selectAllLabel?: React.ReactNode
disabled?: boolean
orientation?: 'horizontal' | 'vertical'
controlPosition?: 'end' | 'start'
```

Types
```ts
type CheckedState = boolean | 'mixed';
interface CheckboxGroupOption { value: string; label?: React.ReactNode; description?: React.ReactNode; disabled?: boolean }
```
