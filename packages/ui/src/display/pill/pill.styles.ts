import { StyleSheet } from 'react-native';

import { createStyles } from '@/core/theme/theme.utils';
import { PILL_DOT, PILL_HEIGHT, PILL_VARIANT } from './pill.constants';
import { getPillColors } from './pill.utils';

export const styles = StyleSheet.create({
  pill: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', height: PILL_HEIGHT, borderWidth: 1, maxWidth: '100%' },
  /** The label's own button, beside the ✕: it fills the pill inside its edge. */
  body: { flexDirection: 'row', alignItems: 'center', height: PILL_HEIGHT - 2, flexShrink: 1 },
  label: { flexShrink: 1 },
  dot: { width: PILL_DOT, height: PILL_DOT, borderRadius: PILL_DOT / 2 },
  remove: { width: PILL_HEIGHT - 2, height: PILL_HEIGHT - 2, alignItems: 'center', justifyContent: 'center' },
});

const colorsOf = (name: string, { background, border, text }: ReturnType<typeof getPillColors>) => [
  [name, { backgroundColor: background, borderColor: border }],
  [`${name}Label`, { color: text }],
  [`${name}Dot`, { backgroundColor: text }],
];

/** Each variant's fill and edge (`success`…), label (`successLabel`…) and dot (`successDot`…), and the same for `on`. */
export const themed = createStyles((t) => ({
  shape: { borderRadius: t.radius.full },
  content: { gap: t.spacing.xs + 2, paddingHorizontal: t.spacing.md },
  removable: { paddingEnd: t.spacing.xs / 2 },
  ...Object.fromEntries([
    ...Object.values(PILL_VARIANT).flatMap((variant) => colorsOf(variant, getPillColors(t.colors, variant))),
    ...colorsOf('on', getPillColors(t.colors, PILL_VARIANT.default, true)),
  ]),
}));
