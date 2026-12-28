/** The browser's parts the cropper uses: the package is typed for React Native, without the DOM. */
export interface WebEvent {
  preventDefault: () => void;
  deltaY: number;
  ctrlKey: boolean;
}

export interface WebWheelNode {
  addEventListener: (type: string, listener: (event: WebEvent) => void, options?: { passive: boolean }) => void;
  removeEventListener: (type: string, listener: (event: WebEvent) => void) => void;
}

interface WebImage {
  crossOrigin: string;
  onload: () => void;
  onerror: () => void;
  src: string;
}

interface WebDraw {
  translate: (x: number, y: number) => void;
  scale: (x: number, y: number) => void;
  rotate: (angle: number) => void;
  drawImage: (image: WebImage, x: number, y: number) => void;
}

interface WebCanvas {
  width: number;
  height: number;
  getContext: (kind: '2d') => WebDraw | null;
  toBlob: (done: (blob: Blob | null) => void, type: string, quality: number) => void;
}

export interface CanvasPage {
  Image: new () => WebImage;
  document: { createElement: (tag: 'canvas') => WebCanvas };
}
