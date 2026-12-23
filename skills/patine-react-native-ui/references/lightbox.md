<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/lightbox

**ImageViewer**
```ts
images: readonly LightboxImage[]
open: boolean
onOpenChange: (open: boolean) => void
value?: number
defaultValue?: number
onValueChange?: (index: number) => void
swipeToClose?: boolean
labels?: Partial<LightboxLabels>
```

Types
```ts
interface LightboxImage { src: string | ImageSourcePropType; alt?: string }
```
