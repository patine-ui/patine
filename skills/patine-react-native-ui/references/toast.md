<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/toast

**Toaster**
```ts
position?: 'bottom' | 'top'
offset?: number
max?: number
duration?: number
insets?: ToastInsets
closeButton?: boolean
closeLabel?: string
```

Functions
```ts
toast: (message: string, options?: ToastOptions) => ToastId
toast.success: (message: string, options?: ToastOptions) => ToastId
toast.error: (message: string, options?: ToastOptions) => ToastId
toast.warning: (message: string, options?: ToastOptions) => ToastId
toast.info: (message: string, options?: ToastOptions) => ToastId
toast.loading: (message: string, options?: ToastOptions) => ToastId
toast.dismiss: (id?: ToastId | undefined) => void
toast.promise: <T>(task: Promise<T> | (() => Promise<T>), messages: ToastPromiseMessages<T>, options?: ToastOptions) => ToastId
```

Types
```ts
interface ToastInsets { top?: number; bottom?: number; left?: number; right?: number }
interface ToastOptions { description?: string; action?: ToastAction; duration?: number; id?: ToastId; toasterId?: string; onDismiss?: (id: ToastId) => void }
interface ToastAction { label: string; onPress: () => void }
type ToastId = string | number;
interface ToastPromiseMessages<T> { loading: string; success: string | ((data: T) => string); error: string | ((error: unknown) => string) }
```
