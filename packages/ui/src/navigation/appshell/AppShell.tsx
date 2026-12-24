import { useCallback, useId, useMemo, useRef, useState } from 'react';
import type { HostInstance } from 'react-native';

import { IS_WEB } from '@/core/core.constants';
import { InertView } from '@/core/primitives/InertView';
import { View } from '@/core/primitives/View';
import { ThemeScope, useLabels, usePlatform, useTheme } from '@/core/theme/ThemeProvider';
import { TooltipProvider } from '@/overlays/tooltip/TooltipProvider';
import { APPSHELL_FORM, DEFAULT_SHORTCUT, TIP_DELAY_MS } from './appshell.constants';
import { styles, themed } from './appshell.styles';
import type { AppShellAction, AppShellBarProps, AppShellLayout, AppShellProps, AppShellState, ShellInfo } from './appshell.types';
import { DockedSidebar } from './components/DockedSidebar';
import { ShellBar } from './components/ShellBar';
import { SidebarSheet } from './components/SidebarSheet';
import { SkipLink } from './components/SkipLink';
import { LayoutContext, ShellContext, StateContext } from './hooks/useAppShell';
import { useShellState } from './hooks/useShellState';
import { useShortcut } from './hooks/useShortcut';
import { SidebarInset } from './Sidebar';

/**
 * The frame of an app, from one list of its places. By its own width it draws a sidebar that collapses to a rail, a rail whose
 * toggle opens the sidebar over the content, or a phone's bottom bar with the rest in a drawer. It has no router: `value` and
 * `onValueChange` plug into yours.
 */
export const AppShell = <T extends string>(props: AppShellProps<T>) => {
  const {
    nav,
    value: _value,
    defaultValue: _defaultValue,
    onValueChange: _onValueChange,
    collapsed: _collapsed,
    defaultCollapsed: _defaultCollapsed,
    onCollapsedChange: _onCollapsedChange,
    open: _open,
    defaultOpen: _defaultOpen,
    onOpenChange: _onOpenChange,
    form: _form,
    defaultForm: _defaultForm,
    breakpoints: _breakpoints,
    persist: _persist,
    insets: _insets,
    collapsible = 'icon',
    side = 'start',
    sidebarHeader,
    sidebarFooter,
    sidebar,
    action,
    tabBar = 'bar',
    hideNavigation = false,
    shortcut = DEFAULT_SHORTCUT,
    'aria-label': labelProp,
    children,
    theme: themeProp,
    style,
    styles: slots,
    onLayout,
    ...rest
  } = props;
  const theme = useTheme(themeProp);
  const words = useLabels();
  const web = usePlatform() === 'web' && IS_WEB;
  const id = useId();
  const shell = useShellState(props);
  const { form, insets, contentWidth, select, folds, hasSheet, canToggle, collapsed, setCollapsed, open, setOpen, toggle } = shell;
  const bar = form === APPSHELL_FORM.bar;
  const label = labelProp ?? words.mainNavigation;
  const main = useRef<HostInstance>(null);
  const [barHeight, setBarHeight] = useState(0);
  const barAway = hideNavigation !== false;
  const barSpace = bar && tabBar !== 'none' && !barAway ? barHeight : insets.bottom;
  useShortcut(shortcut, canToggle && !bar ? toggle : undefined);

  // An action from the drawer closes it, as a choice does.
  const run = useCallback(
    (press: () => void) => {
      setOpen(false);
      press();
    },
    [setOpen]
  );
  const layout = useMemo<AppShellLayout>(
    () => ({
      form,
      contentWidth,
      insets,
      barSpace,
    }),
    [barSpace, contentWidth, form, insets]
  );
  const state = useMemo<AppShellState>(
    () => ({
      collapsed,
      setCollapsed,
      open,
      setOpen,
      toggle,
    }),
    [collapsed, open, setCollapsed, setOpen, toggle]
  );
  const ownAction = useMemo<AppShellAction | undefined>(() => action && { ...action, onPress: () => run(action.onPress) }, [action, run]);
  const { value } = shell;
  const { isOpen, setFold } = folds;
  const beside = shell.docks && shell.column > 0;
  // Whether the drawer is open isn't in here: every row reads this, and none of them changes with it.
  const info = useMemo<ShellInfo>(
    () => ({
      nav,
      value,
      select,
      isOpen,
      setFold,
      action: ownAction,
      header: sidebarHeader,
      footer: sidebarFooter,
      sidebar,
      side,
      label,
      slots,
      shortcut,
      hasSheet,
      canToggle,
      beside,
      main,
      mainId: `${id}-main`,
      controls: hasSheet ? `${id}-sheet` : `${id}-sidebar`,
    }),
    [
      nav,
      value,
      select,
      isOpen,
      setFold,
      ownAction,
      sidebarHeader,
      sidebarFooter,
      sidebar,
      side,
      label,
      slots,
      shortcut,
      hasSheet,
      canToggle,
      beside,
      id,
    ]
  );

  return (
    <ThemeScope theme={themeProp}>
      <TooltipProvider delayDuration={TIP_DELAY_MS}>
        <LayoutContext.Provider value={layout}>
          <StateContext.Provider value={state}>
            <ShellContext.Provider value={info}>
              <View
                {...rest}
                style={[styles.root, themed(theme).root, style]}
                onLayout={(e) => {
                  shell.onLayout(e);
                  onLayout?.(e);
                }}
              >
                {web && !shell.hidden ? <SkipLink onPress={() => main.current?.focus()} /> : null}
                <InertView inert={open} style={[styles.body, side === 'end' && styles.bodyEnd]}>
                  {shell.docks ? (
                    <DockedSidebar
                      id={`${id}-sidebar`}
                      mode={shell.mode}
                      density={shell.fine ? 'mouse' : 'touch'}
                      width={shell.column}
                      cut={shell.cut}
                    />
                  ) : null}
                  <SidebarInset>{children}</SidebarInset>
                </InertView>
                {bar && tabBar !== 'none' && !shell.hidden ? (
                  <ShellBar
                    split={shell.split}
                    away={barAway || open}
                    height={barHeight}
                    onHeight={setBarHeight}
                    render={typeof tabBar === 'function' ? (tabBar as unknown as (props: AppShellBarProps) => React.ReactNode) : undefined}
                  />
                ) : null}
                {hasSheet ? <SidebarSheet key={form} shellWidth={shell.width} /> : null}
              </View>
            </ShellContext.Provider>
          </StateContext.Provider>
        </LayoutContext.Provider>
      </TooltipProvider>
    </ThemeScope>
  );
};
