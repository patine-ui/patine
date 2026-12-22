import { Text } from '@/core/primitives/Text';
import { REQUIRED_MARK } from '@/overlays/sheet/sheet.constants';
import { styles } from '@/overlays/sheet/sheet.styles';
import type { FieldLabelProps } from '@/overlays/sheet/sheet.types';

/** The label above a field. */
export const FieldLabel = ({ label, invalid, required, theme, style }: FieldLabelProps) => (
  <Text theme={theme} size="sm" weight="medium" color={invalid ? 'danger' : 'textSecondary'} style={[styles.fieldLabel, style]}>
    {label}
    {required ? REQUIRED_MARK : null}
  </Text>
);
