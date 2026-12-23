<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/segmented

**ChipGroup**
```ts
items: ReadonlyArray<ChoiceItem<T>>
'aria-label'?: string
iconPosition?: 'bottom' | 'left' | 'right' | 'top'
showArrows?: boolean
renderItem?: (info: ChoiceRenderItemInfo<T>) => React.ReactNode
isEqual?: (a: T, b: T) => boolean
arrowPosition?: 'overlay' | 'outside'
renderArrow?: (side: ChoiceArrowSide, disabled: boolean) => React.ReactNode
value?: T | null | T[]
defaultValue?: T | null | T[]
onValueChange?: (value: NoInferValue<T>, item: ChoiceItem<T>) => void | (value: NoInferValue<T>[], item: ChoiceItem<T>) => void
type?: 'single' | 'multiple'
```

**SegmentedControl**
```ts
items: ReadonlyArray<ChoiceItem<T>>
value?: T | null
'aria-label'?: string
defaultValue?: T | null
onValueChange?: (value: NoInferValue<T>, item: ChoiceItem<T>) => void
iconPosition?: 'bottom' | 'left' | 'right' | 'top'
showArrows?: boolean
renderItem?: (info: ChoiceRenderItemInfo<T>) => React.ReactNode
isEqual?: (a: T, b: T) => boolean
arrowPosition?: 'overlay' | 'outside'
renderArrow?: (side: ChoiceArrowSide, disabled: boolean) => React.ReactNode
```

Types
```ts
interface ChoiceItem<T> { label: string; value: T; disabled?: boolean; icon?: React.ReactNode | ((info: ChoiceIconInfo) => React.ReactNode) }
interface ChoiceIconInfo { selected: boolean; disabled: boolean; color: string }
interface ChoiceRenderItemInfo<T> { item: ChoiceItem<T>; selected: boolean; disabled: boolean; theme: Theme }
type ChoiceArrowSide = 'left' | 'right';
```
