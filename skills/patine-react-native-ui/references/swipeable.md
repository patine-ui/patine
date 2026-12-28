<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/swipeable

**SwipeableRow**
```ts
leadingActions?: readonly SwipeAction[]
trailingActions?: readonly SwipeAction[]
fullSwipe?: boolean
backgroundColor?: string
disabled?: boolean
quiet?: boolean
onOpenChange?: (side: SwipeSide | null) => void
```

Types
```ts
interface SwipeAction { label: string; icon?: React.ReactNode; variant?: 'default' | 'primary' | 'destructive'; color?: string; onPress: () => void }
type SwipeSide = 'leading' | 'trailing';
```
