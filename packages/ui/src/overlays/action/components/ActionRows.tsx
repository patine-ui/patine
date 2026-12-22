import { Fragment, useEffect, useRef } from 'react';
import type { HostInstance } from 'react-native';

import { focusInside, menuKeys } from '@/core/a11y/keyboard.utils';
import { Scroll } from '@/core/primitives/Scroll';
import { AnimatedView } from '@/core/primitives/View';
import { useDirection } from '@/core/theme/ThemeProvider';
import { groupHeadingAt } from '@/core/utils/group.utils';
import { styles } from '@/overlays/action/action.styles';
import type { ActionRowsProps } from '@/overlays/action/action.types';
import { getMenuProps, getRowLabel } from '@/overlays/action/action.utils';
import { ActionBackRow } from './ActionBackRow';
import { ActionGroupHeading } from './ActionGroupHeading';
import { ActionSheetRow } from './ActionSheetRow';

/** One level of a menu's or a sheet's actions. A submenu slides in over it, with a row that goes back. */
export const ActionRows = ({
  level,
  header,
  hasHeader,
  grouped,
  separators,
  rowHeight,
  compact = false,
  iconAtEnd,
  menu = false,
  menuLabel,
  onContentSizeChange,
  theme,
  slots,
}: ActionRowsProps) => {
  const rtl = useDirection() === 'rtl';
  const list = useRef<HostInstance>(null);
  const { rows, parent, left } = level;
  const shown = useRef(parent);
  const target = rows.find((row) => row.label === left) ?? rows[0];
  const targetLabel = target && getRowLabel(target, compact ? target.shortcut : undefined);
  // The pressed row is gone with its level, and focus with it: on to the first row, or back to the submenu's own.
  // biome-ignore lint/correctness/useExhaustiveDependencies: moves focus when the level changes only.
  useEffect(() => {
    if (shown.current === parent) return;
    shown.current = parent;
    focusInside(list.current, targetLabel);
  }, [parent]);

  return (
    <Scroll style={styles.list} bounces={false} onContentSizeChange={onContentSizeChange}>
      <AnimatedView
        ref={list}
        style={level.slide}
        {...getMenuProps(menu, parent ?? menuLabel)}
        {...menuKeys(rtl, parent === undefined ? undefined : level.back)}
      >
        {parent === undefined ? (
          header
        ) : (
          <ActionBackRow
            label={parent}
            onPress={level.back}
            rowHeight={rowHeight}
            compact={compact}
            menu={menu}
            theme={theme}
            slots={slots}
          />
        )}
        {rows.map((action, i) => {
          const heading = groupHeadingAt(rows, i);
          const first = i === 0 && !hasHeader && parent === undefined;
          return (
            <Fragment key={action.label}>
              {heading ? <ActionGroupHeading group={heading} compact={compact} theme={theme} slots={slots} /> : null}
              <ActionSheetRow
                action={action}
                onPress={level.press}
                grouped={grouped}
                separated={!first && !heading && (separators || !!action.separator)}
                rowHeight={rowHeight}
                compact={compact}
                iconAtEnd={iconAtEnd}
                menu={menu}
                theme={theme}
                slots={slots}
              />
            </Fragment>
          );
        })}
      </AnimatedView>
    </Scroll>
  );
};
