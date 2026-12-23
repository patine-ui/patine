import { CloseMark } from '@/core/components/CloseMark';
import { Touchable } from '@/core/primitives/Touchable';
import { useTheme } from '@/core/theme/ThemeProvider';
import { styles, themed } from '@/display/pill/pill.styles';
import type { PillRemoveButtonProps } from '@/display/pill/pill.types';

/** The ✕ after the label, a button beside it rather than inside: a button can't hold another. */
export const PillRemove = ({
  label,
  color,
  disabled,
  onRemove,
  ...button
}: PillRemoveButtonProps & {
  label: string;
  color: string;
  disabled: boolean;
  onRemove: () => void;
}) => (
  <Touchable
    feedback="delete"
    {...button}
    role="button"
    aria-label={label}
    disabled={disabled}
    feedbackColor={color}
    focusRing="inset"
    onPress={onRemove}
    style={[styles.remove, themed(useTheme()).shape]}
  >
    <CloseMark size="sm" color={color} />
  </Touchable>
);
