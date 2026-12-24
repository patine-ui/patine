<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/steps

**Steps**
```ts
steps: readonly StepItem[]
value: number
onValueChange?: (index: number) => void
variant?: 'progress' | 'steps'
orientation?: 'horizontal' | 'vertical'
labels?: Partial<StepsLabels>
```

Types
```ts
interface StepItem { title: string; description?: string; content?: React.ReactNode; error?: boolean; disabled?: boolean }
```
