/** The browser's parts the field uses: the package is typed for React Native, without the DOM. */
export interface WebEvent {
  preventDefault: () => void;
  dataTransfer?: { types: ReadonlyArray<string>; files: ArrayLike<Blob> } | null;
  relatedTarget?: unknown;
  deltaY: number;
  ctrlKey: boolean;
}

export interface WebNode {
  addEventListener: (type: string, listener: (event: WebEvent) => void, options?: { passive: boolean }) => void;
  removeEventListener: (type: string, listener: (event: WebEvent) => void) => void;
  contains: (node: unknown) => boolean;
}

interface WebPicker {
  type: string;
  accept: string;
  files: ArrayLike<Blob> | null;
  onchange: () => void;
  oncancel: () => void;
  click: () => void;
}

export interface WebPage {
  document: { createElement: (tag: 'input') => WebPicker };
}
