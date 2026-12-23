<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/slider

**Slider**
```ts
range?: false | true
value?: number | SliderRange
defaultValue?: number | SliderRange
onValueChange?: (value: number) => void | (value: SliderRange) => void
onValueChanging?: (value: number) => void | (value: SliderRange) => void
min?: number
max?: number
step?: number
disabled?: boolean
showSteps?: boolean
marks?: ReadonlyArray<number | SliderMarkInput>
snapToMarks?: boolean
valueLabel?: 'always' | 'never' | 'drag'
formatValue?: (value: number) => string
minimumIcon?: React.ReactNode
maximumIcon?: React.ReactNode
'aria-label'?: string
thumbLabels?: [string, string]
```

Types
```ts
type SliderRange = [number, number];
interface SliderMarkInput { value: number; label?: string }
```
