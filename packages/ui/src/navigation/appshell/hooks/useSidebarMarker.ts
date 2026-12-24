import { type RefObject, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { HostInstance, ViewStyle } from 'react-native';

import { ARRIVED_MS } from '@/core/animation/animation.constants';
import { useGlide } from '@/core/animation/hooks/useGlide';
import { useReducedMotion } from '@/core/animation/hooks/useReducedMotion';
import { useMeasure } from '@/core/hooks/useMeasure';
import { useTheme } from '@/core/theme/ThemeProvider';
import type { SidebarMarker } from '@/navigation/appshell/appshell.types';

interface TravellingMarker {
  /** The view the rows are placed in */
  list: RefObject<HostInstance | null>;
  marker: SidebarMarker;
  travelling: boolean;
  style: ViewStyle;
}

const COLUMN = { place: 'top', length: 'height' } as const;

/**
 * The mark behind the current row. At rest the row draws it, so it's right on the first paint and stays with the row as groups
 * fold; between two rows one view travels, under every label. `mode` changing moves nothing: it's drawn at once where it belongs.
 */
export const useSidebarMarker = (marked: string | undefined, mode: string): TravellingMarker => {
  const theme = useTheme();
  const measure = useMeasure();
  const still = useReducedMotion();
  const glide = useGlide({ spring: theme.motion.springs.snap, keys: COLUMN, reach: 0 });
  const list = useRef<HostInstance>(null);
  const rows = useRef(new Map<string, HostInstance>());
  const [rest, setRest] = useState<{ key: string | undefined; mode: string }>({ key: marked, mode });
  const [travelling, setTravelling] = useState(false);
  const last = useRef(marked);
  const inFlight = useRef(false);

  // biome-ignore lint/correctness/useExhaustiveDependencies: it runs when the current row or the mode changes, nothing else
  useEffect(() => {
    const from = last.current;
    last.current = marked;
    const settle = () => {
      inFlight.current = false;
      setTravelling(false);
      setRest({ key: marked, mode });
    };
    const was = from === undefined ? undefined : rows.current.get(from);
    const now = marked === undefined ? undefined : rows.current.get(marked);
    if (from === marked || still || mode !== rest.mode || !was || !now) {
      settle();
      return;
    }
    let live = true;
    let landed: ReturnType<typeof setTimeout> | undefined;
    measure(list.current, (box) =>
      measure(was, (start) =>
        measure(now, (end) => {
          if (!live) return;
          if (!inFlight.current) glide.jumpTo(start.y - box.y, start.height);
          inFlight.current = true;
          setTravelling(true);
          glide.glideTo(end.y - box.y, end.height);
          landed = setTimeout(settle, ARRIVED_MS);
        })
      )
    );
    return () => {
      live = false;
      clearTimeout(landed);
    };
  }, [marked, mode]);

  const register = useCallback((key: string, node: HostInstance | null) => {
    if (node) rows.current.set(key, node);
    else rows.current.delete(key);
  }, []);

  // In a new mode the row shows it at once, before the effect has run.
  const restsAt = travelling ? undefined : mode === rest.mode ? rest.key : marked;
  const marker = useMemo<SidebarMarker>(
    () => ({
      restsAt,
      register,
    }),
    [restsAt, register]
  );

  return {
    list,
    marker,
    travelling,
    style: glide.style,
  };
};
