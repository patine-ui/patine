<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/carousel

**Carousel**
```ts
itemWidth?: ItemSize
align?: 'start' | 'center'
loop?: boolean
autoplay?: boolean | number
value?: number
defaultValue?: number
onValueChange?: (index: number) => void
orientation?: 'horizontal' | 'vertical'
scrollEnabled?: boolean
gap?: number
showIndicator?: boolean
showArrows?: boolean
'aria-label'?: string
labels?: Partial<CarouselLabels>
```

**PageIndicator**
```ts
count: number
value: number
onValueChange?: (index: number) => void
label?: string
```

**Pager**
```ts
value?: number
defaultValue?: number
onValueChange?: (index: number) => void
orientation?: 'horizontal' | 'vertical'
scrollEnabled?: boolean
gap?: number
showIndicator?: boolean
showArrows?: boolean
'aria-label'?: string
labels?: Partial<CarouselLabels>
```

Types
```ts
type ItemSize = number | `${number}%`;
```
