import { type AreaNode, addTouchArea, areaAt, reachOf } from './touchArea.utils';

const box = (left: number, top: number, width: number, height = width) => ({
  left,
  top,
  right: left + width,
  bottom: top + height,
});

const control = (at: ReturnType<typeof box>, inside: unknown[] = []) => {
  const node: AreaNode = {
    getBoundingClientRect: () => at,
    contains: (other) => other === node || inside.includes(other),
    click: jest.fn(),
  };
  return node;
};

/** A page that finds, at a point, the first of these that is drawn there. */
const pageOf = (...nodes: AreaNode[]) => ({
  elementFromPoint: (x: number, y: number) => nodes.find((node) => reachOf(node.getBoundingClientRect(), x, y) === 0),
});

const ground = { closest: () => null };

describe('reachOf', () => {
  it('reaches 44pt around a small control, and nothing around a large one', () => {
    expect(reachOf(box(100, 100, 28), 114, 114)).toBe(0);
    expect(reachOf(box(100, 100, 28), 92, 114)).toBe(8);
    expect(reachOf(box(100, 100, 28), 91, 114)).toBeUndefined();
    expect(reachOf(box(100, 100, 60, 34), 98, 110)).toBeUndefined();
    expect(reachOf(box(100, 100, 60, 34), 120, 139)).toBe(5);
  });

  it('is nowhere for a control that is not drawn', () => expect(reachOf(box(0, 0, 0), 0, 0)).toBeUndefined());
});

describe('areaAt', () => {
  const left = control(box(0, 0, 28));
  const right = control(box(32, 0, 28));
  const page = pageOf(left, right);

  it('goes to the nearest of two close neighbours', () => {
    expect(areaAt(page, [left, right], ground, 29, 14)).toBe(left);
    expect(areaAt(page, [left, right], ground, 31, 14)).toBe(right);
    expect(areaAt(page, [left, right], ground, 80, 14)).toBeUndefined();
  });

  it("never takes a neighbour's own press", () => {
    expect(areaAt(page, [left, right], right, 33, 14)).toBeUndefined();
    const field = { closest: () => control(box(32, 0, 200, 40)) };
    expect(areaAt(page, [left], field, 34, 14)).toBeUndefined();
  });

  it('reaches out of a card it is in, over the card', () => {
    const card = { closest: () => control(box(0, 0, 300), [left]) };
    expect(areaAt(page, [left], card, 33, 14)).toBe(left);
  });

  it('is not pressed through what covers it', () =>
    expect(areaAt({ elementFromPoint: () => ground }, [left], ground, 30, 14)).toBeUndefined());
});

describe('addTouchArea', () => {
  const small = control(box(0, 0, 28));
  const listeners: Record<string, (event: object) => void> = {};
  const point = (x: number, y = 14) => [{ clientX: x, clientY: y }];
  const tap = (from: number, to = from, ms = 80) => {
    const preventDefault = jest.fn();
    listeners.touchstart?.({ target: ground, touches: point(from), timeStamp: 0 });
    listeners.touchend?.({ changedTouches: point(to), timeStamp: ms, preventDefault });
    return preventDefault;
  };

  it('presses the control for a tap beside it, and not for a scroll, a long press or once it is gone', () => {
    Reflect.set(globalThis, 'document', {
      ...pageOf(small),
      addEventListener: (type: string, listener: (event: object) => void) => {
        listeners[type] = listener;
      },
    });
    const remove = addTouchArea(small);
    expect(tap(34)).toHaveBeenCalled();
    expect(small.click).toHaveBeenCalledTimes(1);
    tap(34, 60);
    tap(34, 34, 900);
    tap(60);
    remove?.();
    tap(34);
    expect(small.click).toHaveBeenCalledTimes(1);
    Reflect.deleteProperty(globalThis, 'document');
  });
});
