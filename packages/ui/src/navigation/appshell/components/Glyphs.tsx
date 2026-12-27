import { FeelView } from '@/core/animation/feel';
import { useTurnStyle } from '@/core/animation/hooks/useTurnStyle';
import { View } from '@/core/primitives/View';
import { useDirection, useTheme } from '@/core/theme/ThemeProvider';
import { fillOf, strokeOf } from '@/core/utils/style.utils';
import { styles, themed } from '@/navigation/appshell/appshell.styles';

/** A panel with its column, and an arrow the way the column will go. Drawn, as every mark in the core is. */
export const PanelMark = ({ expanded, end }: { expanded: boolean; end: boolean }) => {
  const line = themed(useTheme());
  const rtl = useDirection() === 'rtl';
  const pointsRight = (expanded === end) !== rtl;
  return (
    <View aria-hidden style={styles.glyph}>
      <View style={[styles.glyphPanel, line.glyphLine]}>
        <View style={[styles.glyphRule, line.glyphFill]} />
        <View style={[styles.glyphArrow, line.glyphLine, pointsRight ? styles.pointsRight : styles.pointsLeft]} />
      </View>
    </View>
  );
};

/** Three lines: the drawer. */
export const MenuMark = ({ color }: { color: string }) => (
  <View aria-hidden style={styles.glyph}>
    <View style={styles.glyphMenu}>
      <View style={[styles.glyphBar, fillOf(color)]} />
      <View style={[styles.glyphBar, fillOf(color)]} />
      <View style={[styles.glyphBar, fillOf(color)]} />
    </View>
  </View>
);

/** Points down over open rows, and forward over folded ones. */
export const FoldMark = ({ open }: { open: boolean }) => {
  const theme = useTheme();
  const closed = useDirection() === 'rtl' ? 90 : -90;
  const turn = useTurnStyle(open, theme.motion.springs.snap, undefined, 0, { closed, open: 0 });
  return (
    <FeelView aria-hidden style={[styles.chevron, turn]}>
      <View style={[styles.chevronArms, strokeOf(theme.colors.textSecondary)]} />
    </FeelView>
  );
};

/** An account with a menu. */
export const UpDownMark = () => {
  const line = strokeOf(useTheme().colors.textSecondary);
  return (
    <View aria-hidden style={styles.upDown}>
      <View style={[styles.upArms, line]} />
      <View style={[styles.downArms, line]} />
    </View>
  );
};
