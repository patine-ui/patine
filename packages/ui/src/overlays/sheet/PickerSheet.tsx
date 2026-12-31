import { Scroll } from '@/core/primitives/Scroll';
import { View } from '@/core/primitives/View';
import { ThemeScope, useLabels, useTheme } from '@/core/theme/ThemeProvider';
import { BottomSheet } from './BottomSheet';
import { InlinePanel } from './components/InlinePanel';
import { SheetButton } from './components/SheetButton';
import { Dropdown } from './Dropdown';
import { useDropdownFit } from './hooks/useDropdownFit';
import { FieldSheetContext, InSheetContext, useFieldSheet } from './hooks/useFieldSheet';
import { FIELD_PRESENTATION, PICKER_DROPDOWN_MIN_WIDTH } from './sheet.constants';
import { sheetStyles, styles } from './sheet.styles';
import type { PickerSheetProps } from './sheet.types';

/**
 * BottomSheet with Cancel / Done buttons at the bottom; inside a field set to `dropdown`, a dropdown under it with the buttons
 * below; inside one set to `inline`, the content alone, expanded under it.
 */
export const PickerSheet = ({
  open: visible = false,
  onOpenChange,
  onConfirm,
  confirmDisabled,
  title,
  confirmLabel: confirmLabelProp,
  cancelLabel: cancelLabelProp,
  showCancel = true,
  presentation: presentationProp,
  sheetProps,
  overlay,
  onPressOutside,
  theme: themeProp,
  children,
}: PickerSheetProps) => {
  const words = useLabels();
  const cancelLabel = cancelLabelProp ?? words.cancel;
  const theme = useTheme(themeProp);
  const onClose = () => onOpenChange?.(false);
  const confirmLabel = confirmLabelProp ?? words.done;
  const field = useFieldSheet();
  const presentation = presentationProp ?? field?.presentation;
  const fit = useDropdownFit();
  const cancel = showCancel ? <SheetButton label={cancelLabel} onPress={onClose} theme={theme} /> : undefined;
  const confirm = onConfirm ? (
    <SheetButton label={confirmLabel} onPress={onConfirm} primary disabled={confirmDisabled} theme={theme} />
  ) : undefined;
  // A sheet opened from inside this one isn't in the field.
  const inSheet = presentation !== FIELD_PRESENTATION.inline && presentation !== FIELD_PRESENTATION.dropdown;
  const content = (
    <FieldSheetContext.Provider value={null}>
      <InSheetContext.Provider value={inSheet}>{children}</InSheetContext.Provider>
    </FieldSheetContext.Provider>
  );

  if (presentation === FIELD_PRESENTATION.inline) {
    return (
      <InlinePanel visible={visible} theme={theme}>
        {content}
      </InlinePanel>
    );
  }

  if (presentation === FIELD_PRESENTATION.dropdown) {
    return (
      <Dropdown
        visible={visible}
        onClose={onClose}
        onPressOutside={onPressOutside}
        overlay={overlay}
        anchor={field?.anchor ?? null}
        minWidth={PICKER_DROPDOWN_MIN_WIDTH}
        maxHeight={fit.height}
        ready={fit.measured}
        aria-label={typeof title === 'string' ? title : words.select}
        theme={themeProp}
      >
        <Scroll style={styles.dropdownScroll} bounces={false} nestedScrollEnabled onContentSizeChange={fit.onContentSizeChange}>
          {content}
        </Scroll>
        {cancel || confirm ? (
          <View style={[styles.actions, styles.dropdownFooter, sheetStyles(theme).dropdownFooter]} onLayout={fit.onFooterLayout}>
            {cancel}
            {confirm}
          </View>
        ) : null}
      </Dropdown>
    );
  }

  return (
    <ThemeScope theme={themeProp}>
      <BottomSheet
        open={visible}
        onOpenChange={onClose}
        title={title}
        aria-label={typeof title === 'string' ? title : words.select}
        presentation={presentation}
        // A picker's content scrolls itself
        scrollable={false}
        theme={themeProp}
        footer={
          cancel || confirm ? (
            <View style={styles.actions}>
              {cancel}
              {confirm}
            </View>
          ) : undefined
        }
        // Cancel already closes it
        showCloseButton={!cancel}
        {...sheetProps}
      >
        {content}
      </BottomSheet>
    </ThemeScope>
  );
};
