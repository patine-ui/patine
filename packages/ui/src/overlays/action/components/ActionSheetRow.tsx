import { ChevronMark } from '@/core/components/ChevronMark';
import { CHECK_MARK } from '@/core/core.constants';
import { Text } from '@/core/primitives/Text';
import { Touchable } from '@/core/primitives/Touchable';
import { View } from '@/core/primitives/View';
import { ContentColor } from '@/core/theme/ContentColor';
import { styles, themed } from '@/overlays/action/action.styles';
import type { ActionSheetRowProps } from '@/overlays/action/action.types';
import { getRowLabel, getRowMinHeight, getRowRole, getRowState } from '@/overlays/action/action.utils';

export const ActionSheetRow = ({
  action,
  onPress,
  grouped,
  cancel = false,
  separated,
  rowHeight,
  iconAtEnd = false,
  compact = false,
  menu = false,
  theme,
  slots,
}: ActionSheetRowProps) => {
  const sheet = themed(theme);
  // Disabled rows take Touchable's dim, like every other control.
  const label = action.destructive ? sheet.destructive : grouped ? sheet.groupedLabel : sheet.label;
  // A phone has no keys to press.
  const shortcut = compact ? action.shortcut : undefined;
  const atEnd = grouped && [styles.groupedCheck, sheet.groupedCheck];
  return (
    <Touchable
      theme={theme}
      onPress={() => onPress(action)}
      disabled={action.disabled}
      role={getRowRole(action, menu)}
      aria-label={getRowLabel(action, shortcut)}
      {...getRowState(action, menu)}
      testID={action.testID}
      style={[
        styles.row,
        grouped && styles.groupedRow,
        getRowMinHeight(rowHeight),
        sheet.row,
        compact && sheet.compactRow,
        separated && [styles.separator, sheet.separator],
        slots?.[cancel ? 'cancel' : 'action'],
      ]}
    >
      {iconAtEnd ? null : <ContentColor color={action.destructive ? theme.colors.danger : undefined}>{action.icon}</ContentColor>}
      <View style={grouped ? styles.groupedText : styles.text}>
        <Text
          size={grouped ? 'lg' : compact ? 'sm' : 'md'}
          weight={cancel && grouped ? 'semibold' : 'regular'}
          style={[label, slots?.[cancel ? 'cancelLabel' : 'actionLabel']]}
          numberOfLines={1}
        >
          {action.label}
        </Text>
        {action.description ? (
          <Text size="sm" color="textSecondary" style={slots?.actionDescription} numberOfLines={2}>
            {action.description}
          </Text>
        ) : null}
      </View>
      {shortcut ? (
        <Text size="xs" color="textSecondary">
          {shortcut}
        </Text>
      ) : null}
      {action.selected || action.checked ? (
        <Text weight="semibold" color="primary" style={[atEnd, slots?.check]}>
          {CHECK_MARK}
        </Text>
      ) : null}
      {iconAtEnd ? <ContentColor color={action.destructive ? theme.colors.danger : undefined}>{action.icon}</ContentColor> : null}
      {action.actions ? (
        <View style={atEnd}>
          <ChevronMark />
        </View>
      ) : null}
    </Touchable>
  );
};
