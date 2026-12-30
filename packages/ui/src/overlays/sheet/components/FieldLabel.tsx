import { IS_WEB } from '@/core/core.constants';
import { Text } from '@/core/primitives/Text';
import { REQUIRED_MARK } from '@/overlays/sheet/sheet.constants';
import { styles } from '@/overlays/sheet/sheet.styles';
import type { FieldLabelProps } from '@/overlays/sheet/sheet.types';

/** The label above a field. */
export const FieldLabel = ({ label, htmlFor, invalid, required, theme, style }: FieldLabelProps) => {
  const text = (
    <Text theme={theme} size="sm" weight="medium" color={invalid ? 'danger' : 'textSecondary'} style={[styles.fieldLabel, style]}>
      {label}
      {required ? REQUIRED_MARK : null}
    </Text>
  );
  // React Native Web's Text can be a <label>, but has no way to say whose.
  return IS_WEB && htmlFor ? (
    <label htmlFor={htmlFor} style={styles.contents}>
      {text}
    </label>
  ) : (
    text
  );
};
