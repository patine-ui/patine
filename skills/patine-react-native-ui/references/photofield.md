<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/photofield

**PhotoField**
```ts
value?: string | null
defaultValue?: string | null
onValueChange?: (value: string | null, photo?: CroppedPhoto) => void
onPick?: () => Promise<PhotoSource | null | undefined>
onUpload?: (photo: CroppedPhoto, controls: PhotoUploadControls) => Promise<string | undefined> | Promise<void>
name?: string
size?: number
shape?: 'square' | 'circle'
maxSize?: number
maxBytes?: number
disabled?: boolean
labels?: Partial<PhotoFieldLabels>
```

Import these types from `patine-ui`, not from this path: CropRect.

Types
```ts
interface CroppedPhoto { source: SizedPhoto; crop: CropRect; file?: Blob }
type SizedPhoto = PhotoSource & { width: number; height: number };
interface PhotoSource { uri: string; width?: number; height?: number; fileSize?: number; mimeType?: string }
interface CropRect { x: number; y: number; width: number; height: number }
interface PhotoUploadControls { onProgress: (fraction: number) => void; signal: AbortSignal }
```
