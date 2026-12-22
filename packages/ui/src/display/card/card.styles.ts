import { StyleSheet, type ViewStyle } from 'react-native';

import { SHADOW_LEVEL } from '@/core/theme/theme.constants';
import { createStyles } from '@/core/theme/theme.utils';
import { BLOOM_ARC, BLOOM_DISC, CARD_DESIGN } from './card.constants';

const circle = (radius: number): ViewStyle => ({
  position: 'absolute',
  bottom: -radius,
  end: -radius,
  width: radius * 2,
  height: radius * 2,
  borderRadius: radius,
  pointerEvents: 'none',
});

const bloomArc: ViewStyle = { ...circle(BLOOM_ARC), borderWidth: 1, opacity: 0.4 };

export const styles = StyleSheet.create({
  card: { overflow: 'hidden' },
  footer: { flexDirection: 'row', alignItems: 'center' },
  headerRow: { flexDirection: 'row', alignItems: 'flex-start' },
  headerText: { flex: 1 },
  action: { flexShrink: 0 },
  bloomDisc: circle(BLOOM_DISC),
  bloomArc,
});

/** The design's card surface, its sections' padding, and each shadow level . */
export const themed = createStyles((t) => {
  const look = CARD_DESIGN[t.design];
  return {
    surface: {
      borderRadius: t.radius[look.radius],
      backgroundColor: t.colors[look.fill],
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: t.colors.border,
      paddingVertical: t.spacing.lg,
      gap: t.spacing.lg,
    },
    bloomDisc: { backgroundColor: t.colors.primaryMuted },
    bloomArc: { borderColor: t.colors.primary },
    header: { paddingHorizontal: t.spacing.lg, gap: t.spacing.xs },
    headerRow: { gap: t.spacing.md },
    headerText: { gap: t.spacing.xs },
    content: { paddingHorizontal: t.spacing.lg },
    footer: { paddingHorizontal: t.spacing.lg, gap: t.spacing.sm },
  };
});

/** Each elevation step as a style, by level. */
export const shadowStyles = createStyles((t) =>
  Object.fromEntries(Object.values(SHADOW_LEVEL).map((level) => [level, { boxShadow: t.shadows[level] }]))
);
