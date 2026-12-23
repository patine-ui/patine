import { useCallback, useRef, useState } from 'react';

import { useControllableState } from '@/core/hooks/useControllableState';
import { DEFAULT_COLOR } from '@/pickers/color/color.constants';
import type { ColorPickerProps, ColorPickerState, Hsv } from '@/pickers/color/color.types';
import { hexToHsv, hsvToHex, normalizeHex, splitAlpha, withAlpha } from '@/pickers/color/color.utils';

/**
 * The colour as hex, as hue, saturation and brightness, and its opacity. The pad and sliders keep their own HSV, so taking
 * saturation to grey keeps the hue; a new value from outside resets them. Without `showAlpha` the colour stays opaque.
 */
export const useColorPicker = ({
  value,
  defaultValue,
  onValueChange,
  showAlpha,
}: Pick<ColorPickerProps, 'value' | 'defaultValue' | 'onValueChange' | 'showAlpha'>): ColorPickerState => {
  const [raw, setRaw] = useControllableState(value, defaultValue ?? DEFAULT_COLOR, onValueChange);
  const split = splitAlpha(normalizeHex(raw) ?? DEFAULT_COLOR);
  const alpha = showAlpha ? split.alpha : 1;
  const current = withAlpha(split.rgb, alpha);
  const [hsv, setHsvState] = useState<Hsv>(() => hexToHsv(split.rgb));
  if (hsvToHex(hsv) !== split.rgb) setHsvState(hexToHsv(split.rgb));

  const commit = (next: string) => {
    if (next !== current) setRaw(next);
  };

  const choose = (color: string) => {
    const next = normalizeHex(color);
    if (!next) return;
    const parts = splitAlpha(next);
    setHsvState(hexToHsv(parts.rgb));
    commit(withAlpha(parts.rgb, showAlpha ? parts.alpha : 1));
  };
  const latest = useRef(choose);
  latest.current = choose;

  return {
    value: current,
    rgb: split.rgb,
    hsv,
    alpha,
    // The same one always, so the swatches don't draw again for every step of a drag.
    select: useCallback((color: string) => latest.current(color), []),
    setHsv: (patch) => {
      const next = {
        ...hsv,
        ...patch,
      };
      setHsvState(next);
      commit(withAlpha(hsvToHex(next), alpha));
    },
    setAlpha: (next) => commit(withAlpha(split.rgb, next)),
  };
};
