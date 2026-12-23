import { createContext, useContext } from 'react';

import type { AppShellLayout, AppShellState, PanelInfo, ShellInfo, SidebarMarker } from '@/navigation/appshell/appshell.types';

export const LayoutContext = createContext<AppShellLayout | null>(null);
export const StateContext = createContext<AppShellState | null>(null);
export const ShellContext = createContext<ShellInfo | null>(null);
export const PanelContext = createContext<PanelInfo | null>(null);
export const MarkerContext = createContext<SidebarMarker | null>(null);
/** Inside a labelled group or under another row, where rows are shorter. */
export const SubContext = createContext(false);

const inside = <T>(value: T | null): T => {
  if (value === null) throw new Error('useAppShell and the sidebar’s parts must be inside an AppShell');
  return value;
};

/** The form, the room a view has, the safe area and the space the bar takes. Doesn't change when a drawer opens. */
export const useAppShellLayout = () => inside(useContext(LayoutContext));

/** Everything a view can ask of the shell around it: its form and room, and whether the sidebar is collapsed or open. */
export const useAppShell = (): AppShellLayout & AppShellState => {
  const layout = useAppShellLayout();
  const state = inside(useContext(StateContext));
  return {
    ...layout,
    ...state,
  };
};

export const useShellInfo = () => inside(useContext(ShellContext));
export const usePanel = () => inside(useContext(PanelContext));
