import { Fragment, memo, type ReactNode } from 'react';

import { View } from '@/core/primitives/View';
import { styles } from '@/navigation/appshell/appshell.styles';
import type { AppShellEnd, AppShellGroup, AppShellItem, AppShellNav } from '@/navigation/appshell/appshell.types';
import { groupKey, isGroup } from '@/navigation/appshell/appshell.utils';
import { usePanel, useShellInfo } from '@/navigation/appshell/hooks/useAppShell';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuSub,
} from '@/navigation/appshell/Sidebar';
import { ShellAction } from './ShellAction';

const NavItem = ({ items, ...item }: AppShellItem) => (
  <SidebarMenuItem {...item}>
    {items?.length ? (
      <SidebarMenuSub>
        {items.map((nested) => (
          <SidebarMenuItem key={nested.value} {...nested} />
        ))}
      </SidebarMenuSub>
    ) : undefined}
  </SidebarMenuItem>
);

const NavGroup = ({ items, placement: _placement, ...group }: AppShellGroup) => (
  <SidebarGroup {...group}>
    {items.map((item) => (
      <NavItem key={item.value} {...item} />
    ))}
  </SidebarGroup>
);

const endOf = (end: AppShellEnd | undefined, collapsed: boolean): ReactNode => (typeof end === 'function' ? end({ collapsed }) : end);

const groupsAt = (nav: AppShellNav, end: boolean) =>
  nav.filter((entry): entry is AppShellGroup => isGroup(entry) && (entry.placement === 'end') === end);

/** The sidebar the shell's props make, from the same parts an app can use. */
export const NavEntries = memo(() => {
  const { nav, header, footer, action, sidebar } = useShellInfo();
  const collapsed = usePanel().mode !== 'full';
  if (sidebar) return sidebar;
  const items = nav.filter((entry): entry is AppShellItem => !isGroup(entry));
  const pinned = groupsAt(nav, true);
  return (
    <Sidebar>
      {header ? <SidebarHeader>{endOf(header, collapsed)}</SidebarHeader> : null}
      {action ? <ShellAction {...action} /> : null}
      <SidebarContent>
        <SidebarMenu>
          {items.map((item) => (
            <NavItem key={item.value} {...item} />
          ))}
        </SidebarMenu>
        {groupsAt(nav, false).map((group) => (
          <NavGroup key={groupKey(group.label)} {...group} />
        ))}
        {pinned.length ? (
          <Fragment>
            <View style={styles.gap} />
            {pinned.map((group) => (
              <NavGroup key={groupKey(group.label)} {...group} />
            ))}
          </Fragment>
        ) : null}
      </SidebarContent>
      {footer ? <SidebarFooter>{endOf(footer, collapsed)}</SidebarFooter> : null}
    </Sidebar>
  );
});
