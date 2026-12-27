<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/emoji

**EmojiPicker**
```ts
onSelect: (emoji: string, data: Emoji) => void
columns?: number
emojiSize?: number
height?: number
categories?: EmojiCategory[]
exclude?: string[]
maxEmojiVersion?: number
searchable?: boolean
searchPlaceholder?: string
emptyText?: string
showCategoryBar?: boolean
categoryBarPosition?: 'auto' | 'bottom' | 'top'
showSectionHeaders?: boolean
categoryLabels?: Partial<Record<EmojiSectionKey, string>>
categoryIcons?: Partial<Record<EmojiTabKey, React.ReactNode>>
skinTone?: 0 | 1 | 2 | 3 | 5 | 4
defaultSkinTone?: 0 | 1 | 2 | 3 | 5 | 4
onSkinToneChange?: (tone: SkinTone) => void
showSkinTones?: boolean
recent?: string[]
defaultRecent?: string[]
onRecentChange?: (recent: string[]) => void
showRecent?: boolean
maxRecent?: number
renderEmoji?: EmojiRenderer
```

**EmojiPickerField**
```ts
height?: number
title?: React.ReactNode
columns?: number
emptyText?: string
confirmLabel?: string
cancelLabel?: string
showCancel?: boolean
sheetProps?: Partial<Omit<BottomSheetProps, keyof TriggeredOpenProps | 'trigger' | 'children'>>
searchable?: boolean
searchPlaceholder?: string
closeOnSelect?: boolean
exclude?: string[]
recent?: string[]
emojiSize?: number
categories?: EmojiCategory[]
maxEmojiVersion?: number
showCategoryBar?: boolean
categoryBarPosition?: 'auto' | 'bottom' | 'top'
showSectionHeaders?: boolean
categoryLabels?: Partial<Record<EmojiSectionKey, string>>
categoryIcons?: Partial<Record<EmojiTabKey, React.ReactNode>>
skinTone?: 0 | 1 | 2 | 3 | 5 | 4
defaultSkinTone?: 0 | 1 | 2 | 3 | 5 | 4
onSkinToneChange?: (tone: SkinTone) => void
showSkinTones?: boolean
defaultRecent?: string[]
onRecentChange?: (recent: string[]) => void
showRecent?: boolean
maxRecent?: number
renderEmoji?: EmojiRenderer
label?: string
placeholder?: string
displayValue?: string
disabled?: boolean
clearable?: boolean
renderTrigger?: (info: PickerFieldTriggerInfo) => React.ReactNode
renderChevron?: (info: ChevronInfo) => React.ReactNode
presentation?: 'auto' | 'bottomSheet' | 'modal' | 'dropdown' | 'inline'
error?: FieldError
helperText?: string
required?: boolean
open?: boolean
defaultOpen?: boolean
onOpenChange?: (open: boolean) => void
value?: V | null
defaultValue?: V | null
onValueChange?: (value: V | null) => void
onSelect?: EmojiPickerSheetProps['onSelect']
```

**EmojiPickerSheet**
```ts
onSelect: (emoji: string, data: Emoji) => void
title?: React.ReactNode
confirmLabel?: string
cancelLabel?: string
showCancel?: boolean
presentation?: 'auto' | 'bottomSheet' | 'modal'
sheetProps?: Partial<Omit<BottomSheetProps, keyof TriggeredOpenProps | 'trigger' | 'children'>>
open?: boolean
onOpenChange?: (open: boolean) => void
height?: number
columns?: number
emptyText?: string
searchable?: boolean
searchPlaceholder?: string
exclude?: string[]
recent?: string[]
emojiSize?: number
categories?: EmojiCategory[]
maxEmojiVersion?: number
showCategoryBar?: boolean
categoryBarPosition?: 'auto' | 'bottom' | 'top'
showSectionHeaders?: boolean
categoryLabels?: Partial<Record<EmojiSectionKey, string>>
categoryIcons?: Partial<Record<EmojiTabKey, React.ReactNode>>
skinTone?: 0 | 1 | 2 | 3 | 5 | 4
defaultSkinTone?: 0 | 1 | 2 | 3 | 5 | 4
onSkinToneChange?: (tone: SkinTone) => void
showSkinTones?: boolean
defaultRecent?: string[]
onRecentChange?: (recent: string[]) => void
showRecent?: boolean
maxRecent?: number
renderEmoji?: EmojiRenderer
closeOnSelect?: boolean
```

Functions
```ts
searchEmojis: (query: string, list?: Emoji[]) => Emoji[]
withSkinTone: (e: Emoji, tone: SkinTone) => string
findEmoji: (char: string) => Emoji | undefined
getAllEmojis: () => Emoji[]
```

Import these types from their own path:
```ts
import type { PickerFieldTriggerInfo, FieldError, ChevronInfo } from 'patine-ui/sheet';
```

Types
```ts
interface Emoji { emoji: string; name: string; keywords: string[]; category: EmojiCategory; version: number; skins?: string[] }
type EmojiCategory = 'travel' | 'smileys' | 'people' | 'animals' | 'food' | 'activities' | 'objects' | 'symbols' | 'flags';
type EmojiSectionKey = 'search' | EmojiTabKey;
type EmojiTabKey = EmojiCategory | 'recent';
type SkinTone = 0 | 1 | 2 | 3 | 4 | 5;
type EmojiRenderer = (emoji: string, data: Emoji, size: number) => React.ReactNode;
interface PickerFieldTriggerInfo { open: () => void; displayValue: string; disabled: boolean; error?: FieldError }
type FieldError = string | boolean;
interface ChevronInfo { open: boolean; theme: Theme }
```
