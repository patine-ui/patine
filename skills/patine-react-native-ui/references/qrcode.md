<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/qrcode

**QRCode**
```ts
value: string
size?: number
errorCorrection?: 'L' | 'M' | 'Q' | 'H'
color?: string
backgroundColor?: string
quietZone?: number
logo?: React.ReactNode
logoSize?: number
'aria-label'?: string
onError?: (error: Error) => void
```

Functions
```ts
createQRCode: (text: string, options?: QRCodeOptions) => QRMatrix
```

Types
```ts
interface QRCodeOptions { errorCorrection?: QRErrorCorrection; minVersion?: number; mask?: number }
type QRErrorCorrection = 'L' | 'M' | 'Q' | 'H';
interface QRMatrix { version: number; size: number; errorCorrection: QRErrorCorrection; mask: number; modules: boolean[][] }
```
