import { GRAB_HAND } from './cursor.utils';

jest.mock('@/core/core.constants', () => ({
  ...jest.requireActual('@/core/core.constants'),
  IS_WEB: true,
}));

const page = globalThis as unknown as Record<string, unknown>;
const listeners = new Map<string, () => void>();

beforeEach(() => {
  listeners.clear();
  page.addEventListener = (type: string, listener: () => void) => listeners.set(type, listener);
  page.removeEventListener = (type: string) => listeners.delete(type);
});
afterEach(() => {
  delete page.addEventListener;
  delete page.removeEventListener;
});

describe('GRAB_HAND', () => {
  it.each(['pointerup', 'pointercancel'])('closes the hand while it holds, and opens it on %s', (end) => {
    const currentTarget = { style: { cursor: '' } };
    GRAB_HAND?.onPointerDown({ currentTarget });
    expect(currentTarget.style.cursor).toBe('grabbing');
    listeners.get(end)?.();
    expect(currentTarget.style.cursor).toBe('');
    expect(listeners.size).toBe(0);
  });
});
