<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/rating

**Rating**
```ts
value?: number
defaultValue?: number
onValueChange?: (value: number) => void
max?: number
step?: number
readOnly?: boolean
disabled?: boolean
size?: number
color?: string
emptyColor?: string
renderIcon?: (info: RatingIconInfo) => React.ReactNode
formatValue?: (value: number, max: number) => string
'aria-label'?: string
required?: boolean
name?: string
```

Types
```ts
interface RatingIconInfo { index: number; filled: boolean; color: string; size: number }
```
