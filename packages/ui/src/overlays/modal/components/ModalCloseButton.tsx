import { Button } from '@/actions/button/Button';
import { CloseMark } from '@/core/components/CloseMark';
import { useDialogContext } from '@/overlays/dialog/DialogContext';
import { MODAL_LOOK } from '@/overlays/modal/modal.constants';
import { styles, themed } from '@/overlays/modal/modal.styles';
import { getClosePlace } from '@/overlays/modal/modal.utils';

interface ModalCloseButtonProps {
  label: string;
  /** Room above it, such as the status bar in a full-screen modal */
  top: number;
}

/** The ✕ in the top corner: a ghost icon button. 44pt to touch. */
export const ModalCloseButton = ({ label, top }: ModalCloseButtonProps) => {
  const { setOpen, theme, themeOverride } = useDialogContext();
  return (
    <Button
      theme={themeOverride}
      size="icon"
      variant="ghost"
      aria-label={label}
      onPress={() => setOpen(false)}
      style={[styles.close, themed(theme).close, getClosePlace(top, MODAL_LOOK.padding)]}
    >
      <CloseMark color={theme.colors.textSecondary} />
    </Button>
  );
};
