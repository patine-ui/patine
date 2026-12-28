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

Types
```ts
interface CroppedPhoto { source: SizedPhoto; crop: PhotoCrop; file?: Blob }
type SizedPhoto = PhotoSource & { width: number; height: number };
interface PhotoSource { uri: string; width?: number; height?: number; fileSize?: number; mimeType?: string }
interface PhotoCrop { x: number; y: number; width: number; height: number }
interface PhotoUploadControls { onProgress: (fraction: number) => void; signal: AbortSignal }
```
