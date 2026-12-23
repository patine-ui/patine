import { useState } from 'react';

import {
  AppShell,
  AppShellAccount,
  AppShellBrand,
  AppShellHeader,
  type AppShellIconInfo,
  type AppShellNav,
  type AppShellProps,
  Text,
  useAppShellLayout,
  VStack,
} from 'patine-ui';

import { Icon, type IconName } from '@patine-ui/icons';
import { styles } from '../catalog.styles';

type Place = 'inbox' | 'calendar' | 'files' | 'site' | 'handbook' | 'print' | 'people' | 'archive' | 'settings';
type DemoProps = Pick<AppShellProps<Place>, 'form' | 'collapsible' | 'side' | 'hideNavigation' | 'theme'>;

const icon =
  (name: IconName) =>
  ({ color, size }: AppShellIconInfo) => <Icon name={name} color={color} size={size} />;

const NAV: AppShellNav<Place> = [
  { value: 'inbox', label: 'Inbox', icon: icon('inbox'), badge: 3 },
  { value: 'calendar', label: 'Calendar', icon: icon('calendar') },
  {
    value: 'files',
    label: 'Files',
    icon: icon('folder'),
    items: [
      { value: 'site', label: 'Website', icon: icon('globe'), count: 24 },
      { value: 'handbook', label: 'Handbook', icon: icon('book'), count: 8 },
      { value: 'print', label: 'Print', icon: icon('image'), count: 112 },
    ],
  },
  { label: 'Team', items: [{ value: 'people', label: 'People', icon: icon('users'), count: 14 }], collapsible: true },
  {
    placement: 'end',
    items: [
      { value: 'archive', label: 'Archive', icon: icon('archive') },
      { value: 'settings', label: 'Settings', icon: icon('settings') },
    ],
  },
];

const TITLES: Record<Place, string> = {
  inbox: 'Inbox',
  calendar: 'Calendar',
  files: 'Files',
  site: 'Website',
  handbook: 'Handbook',
  print: 'Print',
  people: 'People',
  archive: 'Archive',
  settings: 'Settings',
};

/** What a view can ask the shell: its form and the room it has. */
const View = ({ title }: { title: string }) => {
  const { form, contentWidth } = useAppShellLayout();
  return (
    <VStack gap="xs" style={styles.shellView}>
      <Text weight="semibold">{title}</Text>
      <Text size="sm" color="textSecondary">
        A {form}, with {contentWidth}pt for this view.
      </Text>
    </VStack>
  );
};

/** The AppShell playground: a small team's workspace. Narrow the page to see it become a rail, then a bottom bar. */
export const AppShellDemo = (props: DemoProps) => {
  const [place, setPlace] = useState<Place>('inbox');
  return (
    <AppShell
      {...props}
      nav={NAV}
      value={place}
      onValueChange={setPlace}
      sidebarHeader={<AppShellBrand mark={<Icon name="layers" size={18} />} title="Harbour" subtitle="Six people" />}
      sidebarFooter={
        <AppShellAccount
          name="Ana Ribeiro"
          description="ana@example.com"
          items={[{ label: 'Settings', onPress: () => setPlace('settings') }]}
        />
      }
      action={{ icon: icon('edit'), label: 'New message', onPress: () => setPlace('inbox') }}
      style={styles.shell}
    >
      <AppShellHeader title={TITLES[place]} />
      <View title={TITLES[place]} />
    </AppShell>
  );
};
