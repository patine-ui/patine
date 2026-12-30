import { useRef, useState } from 'react';

import { usePenGesture } from '@/core/animation/hooks/usePenGesture';
import type { HostRef } from '@/core/core.types';
import { useControllableState } from '@/core/hooks/useControllableState';
import { formText } from '@/core/utils/form.utils';
import { toLayoutScale } from '@/core/utils/touch.utils';
import type { SignaturePadProps, SignatureStroke } from '@/inputs/signature/signature.types';
import { addPoint, isSignatureEmpty } from '@/inputs/signature/signature.utils';

const NONE: readonly SignatureStroke[] = [];

type Params = Pick<SignaturePadProps, 'value' | 'defaultValue' | 'onValueChange' | 'onBegin' | 'onEnd' | 'disabled'>;

/**
 * Drawing on the pad: the pen has the touch from the moment it lands (so a sheet or scroll view around it doesn't move), each move
 * adds a point, and lifting it commits the stroke through `onValueChange`.
 */
export const useSignaturePad = ({ value, defaultValue = NONE, onValueChange, onBegin, onEnd, disabled = false }: Params) => {
  const [strokes, setStrokes] = useControllableState<readonly SignatureStroke[]>(value, defaultValue);
  const [current, setCurrent] = useState<SignatureStroke>([]);
  /** What the last undo or clear took away, to fade out. */
  const [gone, setGone] = useState<{ id: number; strokes: readonly SignatureStroke[] }>({ id: 0, strokes: NONE });
  /** One that opens disabled shows a signature made before. One disabled after signing keeps its buttons' row, so nothing under it jumps. */
  const [signable, setSignable] = useState(!disabled);
  if (!disabled && !signable) setSignable(true);
  const g = useRef({ scale: 1, stroke: [] as SignatureStroke }).current;
  const latest = useRef({ strokes, onValueChange, onBegin, onEnd, disabled, setStrokes });
  latest.current = { strokes, onValueChange, onBegin, onEnd, disabled, setStrokes };

  const commit = (next: SignatureStroke[]) => {
    latest.current.setStrokes(next);
    latest.current.onValueChange?.(next);
  };

  const take = (from: number) => {
    const { strokes: drawn } = latest.current;
    if (!drawn.length) return;
    setGone(({ id }) => ({
      id: id + 1,
      strokes: drawn.slice(from),
    }));
    commit(drawn.slice(0, from));
  };

  const end = () => {
    if (!g.stroke.length) return;
    commit([...latest.current.strokes, g.stroke]);
    g.stroke = [];
    setCurrent([]);
    latest.current.onEnd?.();
  };

  const surface = useRef<HostRef>(null);
  const gesture = usePenGesture({
    enabled: !disabled,
    onDown: (atX, atY) => {
      // A zoomed region of a web page reports screen pixels; the pad draws in its own.
      g.scale = toLayoutScale(surface.current);
      g.stroke = addPoint([], { x: atX * g.scale, y: atY * g.scale });
      setCurrent(g.stroke);
      latest.current.onBegin?.();
    },
    onMove: (x, y) => {
      const next = addPoint(g.stroke, { x: x * g.scale, y: y * g.scale });
      if (next === g.stroke) return;
      g.stroke = next;
      setCurrent(next);
    },
    onUp: end,
  });

  return {
    strokes,
    current,
    empty: isSignatureEmpty(strokes) && current.length === 0,
    signable,
    surface,
    gesture,
    gone,
    undo: () => take(latest.current.strokes.length - 1),
    clear: () => take(0),
    /** With its form: back to `defaultValue` */
    reset: value === undefined ? () => formText(strokes) !== formText(defaultValue) && commit([...defaultValue]) : undefined,
  };
};
