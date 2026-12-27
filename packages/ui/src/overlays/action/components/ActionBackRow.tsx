import { ROW_FEEL } from '@/core/animation/animation.constants';
import { ChevronMark } from '@/core/components/ChevronMark';
import { Text } from '@/core/primitives/Text';
import { Touchable } from '@/core/primitives/Touchable';
import { useLabels } from '@/core/theme/ThemeProvider';
import { styles, themed } from '@/overlays/action/action.styles';
import type { ActionBackRowProps } from '@/overlays/action/action.types';
import { getRowMinHeight, getRowRole } from '@/overlays/action/action.utils';

/** The first row of a submenu: its name, and the way back to the list it opened from. */
export const ActionBackRow = ({ label, onPress, rowHeight, compact, menu, theme, slots }: ActionBackRowProps) => {
  const words = useLabels();
  const sheet = themed(theme);
  return (
    <Touchable
      theme={theme}
      pressFeel={ROW_FEEL}
      focusRing="inset"
      role={getRowRole({}, menu)}
      onPress={onPress}
      aria-label={`${words.back}, ${label}`}
      style={[styles.row, getRowMinHeight(rowHeight), sheet.row, compact && sheet.compactRow, slots?.action]}
    >
      <ChevronMark direction="back" />
      <Text size={compact ? 'sm' : 'md'} weight="semibold" numberOfLines={1} style={[styles.text, slots?.actionLabel]}>
        {label}
      </Text>
    </Touchable>
  );
};
