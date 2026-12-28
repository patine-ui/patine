import type { PhotoSource } from './photofield.types';
import type { WebPage } from './photofield.web.types';

const page = globalThis as unknown as WebPage;

export const releaseUrl = (url: string) => URL.revokeObjectURL(url);

export const toSource = (file: Blob): PhotoSource => ({
  uri: URL.createObjectURL(file),
  fileSize: file.size,
  mimeType: file.type || 'application/octet-stream',
});

/** The browser's own file dialog. `null` when it is closed without a picture. */
export const pickFile = () =>
  new Promise<PhotoSource | null>((resolve) => {
    const input = page.document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = () => {
      const file = input.files?.[0];
      resolve(file ? toSource(file) : null);
    };
    input.oncancel = () => resolve(null);
    input.click();
  });
