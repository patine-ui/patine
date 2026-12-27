<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/image

**Image**
```ts
src?: string | ImageSourcePropType
alt?: string
width?: DimensionValue
height?: DimensionValue
aspectRatio?: number
fit?: 'none' | 'center' | 'stretch' | 'cover' | 'contain'
radius?: ImageRadius
placeholder?: React.ReactNode
fallback?: React.ReactNode
onLoad?: () => void
onError?: () => void
```

Types
```ts
type ImageRadius = number | 'sm' | 'lg' | 'md' | 'sheet' | 'full';
```
