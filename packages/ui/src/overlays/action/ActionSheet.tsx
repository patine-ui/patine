import { useControllableState } from '@/core/hooks/useControllableState';
import { View } from '@/core/primitives/View';
import { ThemeScope, useLabels, useTheme } from '@/core/theme/ThemeProvider';
import { BottomSheet } from '@/overlays/sheet/BottomSheet';
import { SHEET_ROW_HEIGHT } from './action.constants';
import { styles } from './action.styles';
import type { ActionSheetProps } from './action.types';
import { ActionRows } from './components/ActionRows';
import { ActionSheetHeader } from './components/ActionSheetHeader';
import { ActionSheetRow } from './components/ActionSheetRow';
import { useActionLevel } from './hooks/useActionLevel';

/** A list of actions in a bottom sheet, with Cancel under them. `useActionSheet` shows one from a call. */
export const ActionSheet = ({
  open,
  defaultOpen = false,
  onOpenChange,
  trigger,
  actions,
  title,
  message,
  cancelLabel: cancelLabelProp,
  showCancel = true,
  presentation,
  sheetProps,
  styles: slots,
  theme: themeProp,
  testID,
}: ActionSheetProps) => {
  const words = useLabels();
  const cancelLabel = cancelLabelProp ?? words.cancel;
  const theme = useTheme(themeProp);
  const [visible, setVisible] = useControllableState(open, defaultOpen, onOpenChange);
  const onClose = () => setVisible(false);
  const level = useActionLevel(actions, theme.motion.springs.snap, onClose, sheetProps?.onClosed);
  const hasHeader = !!(title || message);

  return (
    <ThemeScope theme={themeProp}>
      <BottomSheet
        expandable={false}
        // Its rows scroll themselves, under a title that stays
        scrollable={false}
        presentation={presentation}
        // Its own rows and Cancel close it; a ✕ would only add a header row
        showCloseButton={false}
        aria-label={title || message || words.actions}
        {...sheetProps}
        trigger={trigger}
        open={visible}
        onOpenChange={setVisible}
        onClosed={level.onClosed}
        theme={themeProp}
        testID={testID}
      >
        <View style={styles.sheet}>
          {/* The title stays put while the actions scroll; a submenu has its own */}
          {level.parent === undefined ? <ActionSheetHeader title={title} message={message} theme={theme} slots={slots} /> : null}
          <ActionRows level={level} header={null} hasHeader={hasHeader} rowHeight={SHEET_ROW_HEIGHT} theme={theme} slots={slots} />
        </View>
        {showCancel && (
          <ActionSheetRow
            action={{ label: cancelLabel, testID: testID ? `${testID}-cancel` : undefined }}
            onPress={() => onClose()}
            cancel
            separated
            rowHeight={SHEET_ROW_HEIGHT}
            theme={theme}
            slots={slots}
          />
        )}
      </BottomSheet>
    </ThemeScope>
  );
};
