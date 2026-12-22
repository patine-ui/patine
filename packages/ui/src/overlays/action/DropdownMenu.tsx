import { useWindowDimensions } from 'react-native';

import { useFinePointer } from '@/core/hooks/useFinePointer';
import { Slot } from '@/core/primitives/Slot';
import { Touchable } from '@/core/primitives/Touchable';
import { View } from '@/core/primitives/View';
import { ThemeScope, useComponentTheme, useDirection } from '@/core/theme/ThemeProvider';
import { isPressableElement } from '@/core/utils/slot.utils';
import { Dropdown } from '@/overlays/sheet/Dropdown';
import { useDropdownFit } from '@/overlays/sheet/hooks/useDropdownFit';
import { ActionSheet } from './ActionSheet';
import { COMPACT_MENU, MENU_ALIGN, MENU_DESIGN, MENU_PRESENTATION } from './action.constants';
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
    design,
    testID,
  } = props;
  const { theme, themeOverride } = useComponentTheme(themeProp, design);
  const look = MENU_DESIGN[theme.design];
  const windowSize = useWindowDimensions();
  const menu = useDropdownMenu(props);
  const level = useActionLevel(actions, theme.animation.duration, menu.close);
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
    <ThemeScope theme={themeOverride}>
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
          styles={slots}
          theme={themeProp}
          design={design}
          testID={testID && `${testID}-menu`}
        />
      ) : (
        <Dropdown
          visible={menu.visible}
          anchor={rect && getMenuAnchor(rect, width ?? look.width, align, windowSize.width, rtl)}
          onClose={menu.close}
          onClosed={level.onClosed}
          maxHeight={fit.height}
          ready={fit.measured}
          style={slots?.menu}
          theme={themeProp}
          design={design}
          testID={testID && `${testID}-menu`}
        >
          <ActionRows
            level={level}
            header={
              <ActionSheetHeader title={title} grouped={look.centeredTitle && !compact} compact={compact} theme={theme} slots={slots} />
            }
            hasHeader={!!title}
            grouped={false}
            separators={look.separators}
            rowHeight={compact ? COMPACT_MENU.rowHeight : look.rowHeight}
            compact={compact}
            iconAtEnd={look.iconAtEnd}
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
