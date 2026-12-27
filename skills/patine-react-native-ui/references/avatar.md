<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/avatar

**Avatar**
```ts
src?: string | ImageSourcePropType
name?: string
size?: AvatarSize
shape?: 'square' | 'circle'
status?: 'online' | 'away' | 'busy' | 'offline'
fallback?: React.ReactNode
```

**AvatarGroup**
```ts
avatars: ReadonlyArray<Pick<AvatarProps, 'name' | 'src'>>
max?: number
size?: AvatarSize
shape?: 'square' | 'circle'
overlap?: number
'aria-label'?: string
```

Types
```ts
type AvatarSize = number | 'sm' | 'lg' | 'md';
```
