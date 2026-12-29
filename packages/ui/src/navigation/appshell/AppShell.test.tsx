import { AccessibilityInfo, Text } from 'react-native';

import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { AppShell } from './AppShell';
import { AppShellAccount } from './AppShellAccount';
import { AppShellHeader } from './AppShellHeader';
import type { AppShellNav, AppShellProps } from './appshell.types';
import { useAppShell } from './hooks/useAppShell';

const NAV: AppShellNav = [
  { value: 'wallet', label: 'Wallet', icon: <Text>w</Text> },
  { value: 'activity', label: 'Activity', badge: 2 },
  { value: 'lists', label: 'Lists', items: [{ value: 'list-a', label: 'List A' }] },
  { label: 'Cards', collapsible: true, icon: <Text>c</Text>, items: [{ value: 'ouro', label: 'Ouro', count: '€4,280.16' }] },
];

const Probe = () => {
  const { form, collapsed, open, contentWidth } = useAppShell();
  return <Text testID="probe">{JSON.stringify({ form, collapsed, open, contentWidth })}</Text>;
};
const probe = () => JSON.parse(String(screen.getByTestId('probe', { includeHiddenElements: true }).props.children));

const draw = (props: Partial<AppShellProps> = {}) =>
  render(
    <AppShell nav={NAV} testID="shell" {...props}>
      <AppShellHeader title="Wallet" />
      <Probe />
    </AppShell>
  );
const resize = (width: number) =>
  fireEvent(screen.getByTestId('shell'), 'layout', { nativeEvent: { layout: { x: 0, y: 0, width, height: 800 } } });

describe('AppShell', () => {
  it('takes its form from its own width', async () => {
    await draw();
    await resize(1440);
    expect(probe()).toMatchObject({ form: 'sidebar', contentWidth: 1176 });
    await resize(834);
    expect(probe()).toMatchObject({ form: 'rail' });
    await resize(390);
    expect(probe()).toMatchObject({ form: 'bar', contentWidth: 392 });
  });

  it('names the current place and says what a row shows', async () => {
    const onValueChange = jest.fn();
    await draw({ form: 'sidebar', onValueChange });
    expect(screen.getByRole('button', { name: 'Wallet' })).toBeSelected();
    await fireEvent.press(screen.getByRole('button', { name: 'Activity, 2' }));
    expect(onValueChange).toHaveBeenCalledWith('activity');
    expect(screen.getByRole('button', { name: 'Ouro, €4,280.16' })).toBeTruthy();
  });

  it('calls back for the current place too', async () => {
    const onValueChange = jest.fn();
    await draw({ form: 'sidebar', value: 'wallet', onValueChange });
    await fireEvent.press(screen.getByRole('button', { name: 'Wallet' }));
    expect(onValueChange).toHaveBeenCalledWith('wallet');
  });

  it('collapses from the toggle, which says what it will do', async () => {
    const onCollapsedChange = jest.fn();
    await draw({ form: 'sidebar', onCollapsedChange });
    await fireEvent.press(screen.getByRole('button', { name: 'Collapse sidebar' }));
    expect(onCollapsedChange).toHaveBeenCalledWith(true);
    expect(probe().collapsed).toBe(true);
    expect(screen.getByRole('button', { name: 'Expand sidebar' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Ouro, €4,280.16' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Cards' })).toBeTruthy();
  });

  it('has no toggle when it does not collapse', async () => {
    await draw({ form: 'sidebar', collapsible: 'none' });
    expect(screen.queryByRole('button', { name: /sidebar/ })).toBeNull();
  });

  it('opens the parent of a nested place', async () => {
    await draw({ form: 'sidebar', value: 'list-a' });
    expect(screen.getByRole('button', { name: 'List A' })).toBeSelected();
  });

  it('opens the drawer from a phone’s header, and closes it on a choice', async () => {
    const onOpenChange = jest.fn();
    await draw({ form: 'bar', onOpenChange, sidebarFooter: <AppShellAccount name="Amara Okafor" /> });
    await fireEvent.press(screen.getByRole('button', { name: 'Open menu' }));
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    await fireEvent.press(screen.getByRole('button', { name: 'Ouro, €4,280.16' }));
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it('moves a phone’s screen reader into the drawer once it is there', async () => {
    const send = jest.spyOn(AccessibilityInfo, 'sendAccessibilityEvent').mockImplementation(() => {});
    await draw({ form: 'bar' });
    expect(send).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByRole('button', { name: 'Open menu' }));
    await waitFor(async () => {
      // The stand-in for the UI thread looks again when it is drawn.
      await resize(380 + Math.random());
      expect(send).toHaveBeenCalledTimes(1);
    });
    expect(send.mock.calls[0]?.[1]).toBe('focus');
    send.mockRestore();
  });

  it('has no menu on a phone when the bar holds everything', async () => {
    await draw({ form: 'bar', nav: NAV.slice(0, 2) });
    expect(screen.queryByRole('button', { name: 'Open menu' })).toBeNull();
  });

  it('folds the sixth place into More, which opens the drawer', async () => {
    const onValueChange = jest.fn();
    const nav = ['a', 'b', 'c', 'd', 'e', 'f'].map((value) => ({
      value,
      label: value,
    }));
    await draw({ form: 'bar', nav, onValueChange });
    await fireEvent.press(screen.getByRole('tab', { name: 'More' }));
    expect(probe().open).toBe(true);
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('closes what is open when the form changes', async () => {
    await draw({ defaultOpen: true });
    await resize(390);
    await resize(834);
    expect(probe().open).toBe(false);
  });

  it('says nothing to the app when a new form closes it, and opens again for the user', async () => {
    const onOpenChange = jest.fn();
    await draw({ open: true, onOpenChange });
    await resize(390);
    await resize(834);
    expect(probe().open).toBe(false);
    expect(onOpenChange).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByRole('button', { name: 'Expand sidebar' }));
    expect(onOpenChange.mock.calls).toEqual([[true]]);
    expect(probe().open).toBe(true);
  });

  it.each(['bar', 'rail'] as const)('draws no row again as the sidebar opens over a %s', async (form) => {
    const icon = jest.fn(() => null);
    await draw({
      form,
      nav: [...NAV, { label: 'More', items: [{ value: 'help', label: 'Help', icon }] }],
      action: { label: 'Send', onPress: jest.fn() },
    });
    const toggle = () => fireEvent.press(screen.getByRole('button', { name: /Open menu|Expand sidebar/ }));
    await toggle();
    await fireEvent.press(screen.getAllByRole('button', { name: 'Send' }).slice(-1)[0] as never);
    expect(probe().open).toBe(false);
    icon.mockClear();
    await toggle();
    expect(probe().open).toBe(true);
    expect(icon).not.toHaveBeenCalled();
  });

  it('draws no navigation while it is hidden', async () => {
    await draw({ form: 'sidebar', hideNavigation: true });
    expect(screen.queryByRole('button', { name: 'Wallet' })).toBeNull();
  });

  it('hands a bar of your own its items and the action', async () => {
    const onPress = jest.fn();
    const tabBar = jest.fn(() => null);
    await draw({ form: 'bar', tabBar, action: { label: 'Send money', onPress } });
    const props = (
      tabBar.mock.calls as unknown as [{ items: { value: string }[]; value: string; action: { onPress: () => void } }][]
    )[0]?.[0];
    expect(props?.items.map(({ value }) => value)).toEqual(['wallet', 'activity', 'lists']);
    expect(props?.value).toBe('wallet');
    await act(async () => props?.action.onPress());
    expect(onPress).toHaveBeenCalled();
  });
});
