import { Button } from '@/actions/button/Button';
import { useDialogContext } from '@/overlays/dialog/DialogContext';
import type { DialogActionProps } from '@/overlays/dialog/dialog.types';

/** A Button in the dialog's theme. */
export const DialogButton = (props: DialogActionProps) => <Button theme={useDialogContext().themeOverride} {...props} />;
