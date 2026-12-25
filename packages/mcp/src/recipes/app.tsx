import { useState } from 'react';
import { StyleSheet } from 'react-native';

import {
  AppShell,
  AppShellHeader,
  type AppShellIconInfo,
  type AppShellNav,
  Box,
  type ColorScheme,
  Container,
  EmptyState,
  PatineProvider,
  type PatineProviderProps,
  Toaster,
} from 'patine-ui';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@patine-ui/icons';

type Place = 'trips' | 'saved' | 'settings';

const icon =
  (name: IconName) =>
  ({ color, size }: AppShellIconInfo) => <Icon name={name} color={color} size={size} />;

// One list of places: a bar on a phone, a rail on a tablet, a sidebar on a desktop.
const NAV: AppShellNav<Place> = [
  { value: 'trips', label: 'Trips', icon: icon('map') },
  { value: 'saved', label: 'Saved', icon: icon('bookmark') },
  { value: 'settings', label: 'Settings', icon: icon('settings') },
];

// Put the screens here. Until one exists, say so.
const SCREENS: Record<Place, { title: string; empty: string; says: string }> = {
  trips: { title: 'Trips', empty: 'No trips yet', says: 'The ones you plan show up here.' },
  saved: { title: 'Saved', empty: 'Nothing saved', says: 'Keep a place and find it here later.' },
  settings: { title: 'Settings', empty: 'Settings come here', says: 'See the recipe called settings.' },
};

const Places = () => {
  const insets = useSafeAreaInsets();
  const [place, setPlace] = useState<Place>('trips');
  const { title, empty, says } = SCREENS[place];
  return (
    <>
      <AppShell nav={NAV} value={place} onValueChange={setPlace} insets={insets} style={styles.fill}>
        <AppShellHeader title={title} size="large" />
        <Container size="sm" padding="lg" style={styles.fill}>
          <EmptyState title={empty} description={says} />
        </Container>
      </AppShell>
      <Toaster insets={insets} />
    </>
  );
};

interface AppProps {
  /** From make_theme, in a file of its own */
  theme?: PatineProviderProps['theme'];
  darkTheme?: PatineProviderProps['darkTheme'];
  /** 'auto' follows the phone. Keep the choice from the settings screen here */
  colorScheme?: ColorScheme;
}

/** The root. With Expo Router, the first two wrappers are already there: this goes in `app/_layout.tsx` without them. */
const App = ({ theme, darkTheme, colorScheme = 'auto' }: AppProps) => (
  <GestureHandlerRootView style={styles.fill}>
    <SafeAreaProvider>
      <PatineProvider theme={theme} darkTheme={darkTheme} colorScheme={colorScheme}>
        <Box flex={1} background="background">
          <Places />
        </Box>
      </PatineProvider>
    </SafeAreaProvider>
  </GestureHandlerRootView>
);

const styles = StyleSheet.create({ fill: { flex: 1 } });

export default App;
