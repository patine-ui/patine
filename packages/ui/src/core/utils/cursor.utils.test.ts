import { GRAB_HAND, GRAB_SURFACE } from './cursor.utils';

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

  it('gives back the cursor the surface came with, even when it is held twice', () => {
    const currentTarget = { style: { cursor: 'grab' } };
    GRAB_SURFACE.onPointerDown?.({ currentTarget });
    GRAB_SURFACE.onPointerDown?.({ currentTarget });
    listeners.get('pointerup')?.();
    expect(currentTarget.style.cursor).toBe('grab');
  });

  it.each([
    ['button', 1],
    ['slider', 0],
  ])('holds the mouse of a surface that is a %s', (role, times) => {
    const target = { setPointerCapture: jest.fn() };
    const currentTarget = { style: { cursor: '' }, getAttribute: () => role };
    GRAB_SURFACE.onPointerDown?.({ currentTarget, target, nativeEvent: { pointerId: 7 } });
    expect(target.setPointerCapture.mock.calls).toEqual(Array(times).fill([7]));
  });
});
