<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/signature

**SignaturePad**
```ts
value?: readonly SignatureStroke[]
defaultValue?: readonly SignatureStroke[]
onValueChange?: (strokes: SignatureStroke[]) => void
onBegin?: () => void
onEnd?: () => void
strokeColor?: string
strokeWidth?: number
height?: number
showClear?: boolean
showUndo?: boolean
disabled?: boolean
labels?: Partial<SignatureLabels>
```

Types
```ts
type SignatureStroke = readonly SignaturePoint[];
interface SignaturePoint { x: number; y: number }
```
