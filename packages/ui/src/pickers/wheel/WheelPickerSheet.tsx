import { useDesignOverride } from '@/core/theme/ThemeProvider';
import { PickerSheet, useDraft } from '@/overlays/sheet';
import { SheetContent } from '@/overlays/sheet/SheetContent';
import { WheelPicker } from './WheelPicker';
import type { WheelPickerSheetProps } from './wheel.types';
import { firstItemValue } from './wheel.utils';

export const WheelPickerSheet = <T,>({
  open: visible = false,
  onOpenChange,
  title,
  confirmLabel,
  cancelLabel,
  showCancel,
  presentation,
  sheetProps,
  theme: themeProp,
  design,
  value,
  onConfirm,
  ...rest
}: WheelPickerSheetProps<T>) => {
  const theme = useDesignOverride(themeProp, design);
  const onClose = () => onOpenChange?.(false);
  const [draft, setDraft] = useDraft<T>(value ?? (firstItemValue(rest.items) as T), visible, { commit: onConfirm });
  const name = rest['aria-label'] ?? (typeof title === 'string' ? title : undefined);
  return (
    <PickerSheet
      {...{ open: visible, onOpenChange: onClose, title, confirmLabel, cancelLabel, showCancel, presentation, sheetProps, theme }}
      onConfirm={() => {
        onConfirm(draft);
        onClose();
      }}
    >
      <SheetContent>
        <WheelPicker<T> {...rest} aria-label={name} theme={theme} value={draft} onValueChange={setDraft} />
      </SheetContent>
    </PickerSheet>
  );
};
