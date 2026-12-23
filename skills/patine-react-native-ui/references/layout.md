<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/layout

**AspectRatio**
```ts
ratio?: number
width?: DimensionValue
```

**Box**
```ts
padding?: Space
paddingX?: Space
paddingY?: Space
margin?: Space
marginX?: Space
marginY?: Space
gap?: Space
background?: keyof Theme['colors']
radius?: 'sm' | 'lg' | 'md' | 'sheet' | 'full'
border?: boolean
shadow?: 'none' | 'sm' | 'lg' | 'md' | 'xs' | 'xl'
flex?: number
row?: boolean
direction?: 'row' | 'column'
wrap?: boolean
align?: 'flex-start' | 'flex-end' | 'center' | 'stretch' | 'baseline'
justify?: 'flex-start' | 'flex-end' | 'center' | 'space-between' | 'space-around' | 'space-evenly'
```

**Center**
```ts
fill?: boolean
```

**Container**
```ts
size?: 'sm' | 'lg' | 'md' | 'full' | 'xl'
padding?: Space
```

**Grid**
```ts
columns?: number
minColumnWidth?: number
gap?: Space
rowGap?: Space
columnGap?: Space
```

**Spacer**
```ts
size?: Space
```

Import these types from `patine-ui`, not from this path: Space.

Types
```ts
type Space = number | 'sm' | 'lg' | 'md' | 'xs' | 'xl';
```
