import { useWindowDimensions } from 'react-native';

import { useFinePointer } from '@/core/hooks/useFinePointer';
import { Slot } from '@/core/primitives/Slot';
import { Touchable } from '@/core/primitives/Touchable';
import { View } from '@/core/primitives/View';
import { ThemeScope, useDirection, useTheme } from '@/core/theme/ThemeProvider';
import { isPressableElement } from '@/core/utils/slot.utils';
import { Dropdown } from '@/overlays/sheet/Dropdown';
import { useDropdownFit } from '@/overlays/sheet/hooks/useDropdownFit';
import { ActionSheet } from './ActionSheet';
import { COMPACT_ROW_HEIGHT, MENU_ALIGN, MENU_PRESENTATION, MENU_ROW_HEIGHT, MENU_WIDTH } from './action.constants';
import type { DropdownMenuProps } from './action.types';
import { getMenuAnchor, getTriggerKeys } from './action.utils';
import { ActionRows } from './components/ActionRows';
import { ActionSheetHeader } from './components/ActionSheetHeader';
import { useActionLevel } from './hooks/useActionLevel';
import { useDropdownMenu } from './hooks/useDropdownMenu';

/** A menu of actions, checkboxes and submenus that drops from its trigger, or opens as an ActionSheet. Tap the trigger, or long-press (right-click) it as a context menu. */
export const DropdownMenu = (props: DropdownMenuProps) => {
  const rtl = useDirection() === 'rtl';
  const {
    actions,
    children,
    title,
    align = MENU_ALIGN.auto,
    width,
    presentation = MENU_PRESENTATION.menu,
    openOnLongPress = false,
    disabled,
    'aria-label': accessibilityLabel,
    style,
    styles: slots,
    theme: themeProp,
    testID,
  } = props;
  const theme = useTheme(themeProp);
  const windowSize = useWindowDimensions();
  const menu = useDropdownMenu(props);
  const level = useActionLevel(actions, theme.motion.springs.snap, menu.close);
  const rect = menu.anchor.rect;
  const fit = useDropdownFit();
  const trigger = {
    onPress: openOnLongPress ? undefined : menu.open,
    onLongPress: openOnLongPress ? menu.open : undefined,
    disabled,
    'aria-label': accessibilityLabel,
    'aria-expanded': menu.visible,
    'aria-haspopup': presentation === MENU_PRESENTATION.sheet ? ('dialog' as const) : ('menu' as const),
    style: slots?.trigger,
    testID,
  };
  // A mouse needs no 44 pt rows: desktop menus are compact and quiet, as on macOS and Windows.
  const compact = useFinePointer();

  return (
    <ThemeScope theme={themeProp}>
      <View ref={menu.anchor.ref} collapsable={false} style={style} {...getTriggerKeys(menu, openOnLongPress)}>
        {typeof children === 'function' ? (
          children({ open: menu.open, visible: menu.visible })
        ) : isPressableElement(children) ? (
          // A Button child is the trigger itself: one button, not a button inside a button.
          <Slot {...trigger}>{children}</Slot>
        ) : (
          <Touchable theme={theme} role="button" aria-disabled={disabled} {...trigger}>
            {children}
          </Touchable>
        )}
      </View>
      {presentation === MENU_PRESENTATION.sheet ? (
        <ActionSheet
          open={menu.visible}
          onOpenChange={menu.close}
          actions={actions}
          title={title}
          sheetProps={{
            ...(!title && accessibilityLabel ? { 'aria-label': accessibilityLabel } : null),
            styles: { sheet: slots?.menu },
          }}
          styles={slots}
          theme={themeProp}
          testID={testID && `${testID}-menu`}
        />
      ) : (
        <Dropdown
          visible={menu.visible}
          anchor={rect && getMenuAnchor(rect, width ?? MENU_WIDTH, align, windowSize.width, rtl)}
          onClose={menu.close}
          onClosed={level.onClosed}
          maxHeight={fit.height}
          ready={fit.measured}
          style={slots?.menu}
          theme={themeProp}
          testID={testID && `${testID}-menu`}
        >
          <ActionRows
            level={level}
            header={<ActionSheetHeader title={title} compact={compact} theme={theme} slots={slots} />}
            hasHeader={!!title}
            rowHeight={compact ? COMPACT_ROW_HEIGHT : MENU_ROW_HEIGHT}
            compact={compact}
            menu
            menuLabel={title ?? accessibilityLabel}
            onContentSizeChange={fit.onContentSizeChange}
            theme={theme}
            slots={slots}
          />
        </Dropdown>
      )}
    </ThemeScope>
  );
};

// It holds a button, so a pressable ListItem keeps it beside the row, never inside it.
DropdownMenu.pressable = true;
