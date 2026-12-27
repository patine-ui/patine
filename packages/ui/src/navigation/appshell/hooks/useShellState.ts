import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { type LayoutChangeEvent, useWindowDimensions } from 'react-native';

import { useControllableState } from '@/core/hooks/useControllableState';
import { useFinePointer } from '@/core/hooks/useFinePointer';
import { useHydrated } from '@/core/hooks/useHydrated';
import { APPSHELL_BREAKPOINTS, APPSHELL_FORM, APPSHELL_LOOK } from '@/navigation/appshell/appshell.constants';
import type { AppShellForm, AppShellInsets, AppShellNav, AppShellProps, PanelMode } from '@/navigation/appshell/appshell.types';
import { findTrail, firstValue, getContentWidth, getForm, groupKey, splitNav } from '@/navigation/appshell/appshell.utils';
import { useCollapsed } from './useCollapsed';

/** The shell's width and the form it asks for: the window's until the shell is measured, and on a server the one it's told. */
const useForm = ({
  form,
  defaultForm = APPSHELL_FORM.sidebar,
  breakpoints = APPSHELL_BREAKPOINTS,
}: Pick<AppShellProps, 'form' | 'defaultForm' | 'breakpoints'>) => {
  const drawn = useHydrated();
  const windowWidth = useWindowDimensions().width;
  const [measured, setMeasured] = useState<number>();
  const width = measured ?? windowWidth;
  const fromWidth: AppShellForm = drawn && width > 0 ? getForm(width, breakpoints) : defaultForm;
  const onLayout = useCallback((e: LayoutChangeEvent) => setMeasured(e.nativeEvent.layout.width), []);
  return {
    form: form ?? fromWidth,
    width,
    onLayout,
  };
};

/** Which groups and parents show their rows. The one with the current place in it opens as the place becomes current. */
const useFolds = (nav: AppShellNav, value: string) => {
  const trail = findTrail(nav, value);
  const [folds, setFolds] = useState<Record<string, boolean>>(() => (trail?.parent ? { [trail.parent.value]: true } : {}));
  const setFold = useCallback(
    (key: string, open: boolean) =>
      setFolds((all) => ({
        ...all,
        [key]: open,
      })),
    []
  );
  const seen = useRef(value);
  // biome-ignore lint/correctness/useExhaustiveDependencies: only a new place opens its group; folding it by hand stays folded
  useEffect(() => {
    if (seen.current === value) return;
    seen.current = value;
    if (trail?.group) setFold(groupKey(trail.group.label), true);
    if (trail?.parent) setFold(trail.parent.value, true);
  }, [value]);
  const isOpen = useCallback((key: string, fallback: boolean) => folds[key] ?? fallback, [folds]);
  return {
    isOpen,
    setFold,
  };
};

const useInsets = ({ top = 0, bottom = 0, start = 0, end = 0 }: AppShellInsets = {}) =>
  useMemo(
    () => ({
      top,
      bottom,
      start,
      end,
    }),
    [top, bottom, start, end]
  );

/** Everything an AppShell knows: its form, the column's mode and width, what's current, collapsed and open. */
export const useShellState = <T extends string>(props: AppShellProps<T>) => {
  const { nav, collapsible = 'icon', hideNavigation = false, sidebarFooter, sidebar } = props;
  const { form, width, onLayout } = useForm(props);
  const fine = useFinePointer();
  const insets = useInsets(props.insets);
  const onValueChange = useRef(props.onValueChange);
  onValueChange.current = props.onValueChange;
  const tellValue = useCallback((next: string) => onValueChange.current?.(next as T), []);
  const [value, setValue] = useControllableState<string>(props.value, props.defaultValue ?? firstValue(nav) ?? '', tellValue);
  const [wantsCollapsed, setCollapsed] = useCollapsed(props);
  const [wantsOpen, setOpenValue] = useControllableState(props.open, props.defaultOpen ?? false, props.onOpenChange);
  const folds = useFolds(nav, value);
  const split = useMemo(() => splitNav(nav, !!sidebarFooter || !!sidebar), [nav, sidebar, sidebarFooter]);

  const hidden = hideNavigation === true;
  const docks = form !== APPSHELL_FORM.bar && !hidden;
  const folded = collapsible !== 'none' && (form === APPSHELL_FORM.rail || wantsCollapsed);
  const collapsed = form === APPSHELL_FORM.sidebar && folded;
  const gone = collapsible === 'offcanvas' && folded;
  const mode: PanelMode = folded && !gone ? (fine ? 'rail' : 'named') : 'full';
  const column = !docks || gone ? 0 : APPSHELL_LOOK.width[mode];
  const hasSheet = !hidden && (form === APPSHELL_FORM.bar ? split.drawerHasMore : form === APPSHELL_FORM.rail && folded);
  // A new form shuts it without a word to the app, whose own `open` may still say otherwise until the user or the app changes it.
  const [shut, setShut] = useState(false);
  if (shut && !wantsOpen) setShut(false);
  const wanted = wantsOpen && !shut;
  const open = hasSheet && wanted;

  const latest = useRef({ open: wanted });
  latest.current = { open: wanted };
  const setOpen = useCallback(
    (next: boolean) => {
      if (next === latest.current.open) return;
      setShut(false);
      setOpenValue(next);
    },
    [setOpenValue]
  );
  const lastForm = useRef(form);
  useEffect(() => {
    if (lastForm.current === form) return;
    lastForm.current = form;
    if (latest.current.open) setShut(true);
  }, [form]);
  // The render the form changes in, and only that one: the column cuts to its new width.
  const cut = lastForm.current !== form;

  const canToggle = hasSheet || (form === APPSHELL_FORM.sidebar && !hidden && collapsible !== 'none');
  const toggle = useCallback(() => {
    if (form === APPSHELL_FORM.sidebar) setCollapsed(!wantsCollapsed);
    else setOpen(!latest.current.open);
  }, [form, setCollapsed, setOpen, wantsCollapsed]);
  const select = useCallback(
    (next: string) => {
      setOpen(false);
      setValue(next);
    },
    [setOpen, setValue]
  );

  return {
    form,
    width,
    onLayout,
    insets,
    fine,
    value,
    select,
    split,
    folds,
    mode,
    column,
    cut,
    docks,
    hidden,
    hasSheet,
    canToggle,
    collapsed,
    setCollapsed,
    open,
    setOpen,
    toggle,
    contentWidth: getContentWidth(width - insets.start - insets.end, column),
  };
};
