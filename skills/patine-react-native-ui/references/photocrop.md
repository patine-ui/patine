<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/photocrop

**PhotoCrop**
```ts
source: PhotoSource
onUse: (cut: PhotoCut) => void
shapes?: CropShape[]
wideRatio?: number
focus?: { x: number; y: number }
straighten?: boolean
minSize?: Partial<Record<CropShape, CropSizePixels>>
renderPreview?: (info: CropPreviewInfo) => React.ReactNode
onCancel?: () => void
onAnother?: () => void
maxSize?: number
labels?: Partial<PhotoCropLabels>
```

Types
```ts
interface PhotoSource { uri: string; width?: number; height?: number; fileSize?: number; mimeType?: string }
interface PhotoCut { source: SizedPhoto; shape: CropShape; crop: CropRect; turn: number; file?: Blob }
type SizedPhoto = PhotoSource & { width: number; height: number };
type CropShape = 'circle' | 'square' | 'wide';
interface CropRect { x: number; y: number; width: number; height: number }
interface CropSizePixels { width: number; height: number }
interface CropPreviewInfo { shape: CropShape; wide: boolean; cut: (width: number, radius?: number) => React.ReactNode }
```
