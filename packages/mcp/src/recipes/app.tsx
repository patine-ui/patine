import { useState } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';

import { AppShell, AppShellHeader, type AppShellIconInfo, type AppShellNav } from 'patine-ui/appshell';
import { Button } from 'patine-ui/button';
import { type ColorScheme, PatineProvider, type PatineProviderProps, Scroll } from 'patine-ui/core';
import { EmptyState } from 'patine-ui/empty';
import { Box, Container } from 'patine-ui/layout';
import { List, ListItem } from 'patine-ui/list';
import { VStack } from 'patine-ui/stack';
import { Text } from 'patine-ui/text';
import { Toaster } from 'patine-ui/toast';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@patine-ui/icons';

/** From this width there is room for two columns */
const WIDE = 840;

type Place = 'trips' | 'saved';

const icon =
  (name: IconName) =>
  ({ color, size }: AppShellIconInfo) => <Icon name={name} color={color} size={size} />;

// One list of places: a bar on a phone, a rail on a tablet, a sidebar on a desktop. Add one when its screen exists.
const NAV: AppShellNav<Place> = [
  { value: 'trips', label: 'Trips', icon: icon('map') },
  { value: 'saved', label: 'Saved', icon: icon('bookmark') },
];

const NEXT = { title: 'Sailing around Faial', days: 15, pack: ['Rain jacket', 'Passport', 'Shoes that can get wet'] };
const LATER = [
  { title: 'Kyoto on foot', when: '2 to 11 March' },
  { title: 'Two huts in the Atlas', when: '18 to 21 April' },
];

/** The one number they open the app for has the brand to itself. Everything else is quiet. */
const Trips = ({ wide }: { wide: boolean }) => (
  <Box direction={wide ? 'row' : 'column'} gap="xl">
    <Box background="primary" radius="lg" padding="xl" gap="xl" style={wide && styles.hero}>
      <Text size="lg" color="onPrimary">
        {NEXT.title} starts in
      </Text>
      <Text size="hero" weight="semibold" font="numeric" color="onPrimary">
        {NEXT.days} days
      </Text>
    </Box>
    <VStack gap="xl" style={wide && styles.fill}>
      <List title="Still to pack" style={styles.flush}>
        {NEXT.pack.map((thing) => (
          <ListItem key={thing} title={thing} />
        ))}
      </List>
      <List title="After that" style={styles.flush}>
        {LATER.map(({ title, when }) => (
          <ListItem key={title} title={title} value={when} />
        ))}
      </List>
    </VStack>
  </Box>
);

const Places = () => {
  const insets = useSafeAreaInsets();
  const wide = useWindowDimensions().width >= WIDE;
  const [place, setPlace] = useState<Place>('trips');
  return (
    <>
      <AppShell nav={NAV} value={place} onValueChange={setPlace} insets={insets} style={styles.fill}>
        <AppShellHeader title={place === 'trips' ? 'Trips' : 'Saved'} size="large" />
        <Scroll>
          <Container size={wide ? 'lg' : 'sm'} padding="lg" style={wide && styles.underBar}>
            {place === 'trips' ? (
              <Trips wide={wide} />
            ) : (
              <EmptyState
                title="Nothing saved yet"
                description="A place you keep waits for you here."
                action={<Button onPress={() => setPlace('trips')}>See your trips</Button>}
              />
            )}
          </Container>
        </Scroll>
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

const styles = StyleSheet.create({
  hero: { flex: 1, minHeight: 360, justifyContent: 'space-between' },
  fill: { flex: 1 },
  // On a phone the large title leaves this space. The bar of a wide window doesn't.
  underBar: { paddingTop: 16 },
  // The Container already has the page's sides.
  flush: { marginHorizontal: 0 },
});

export default App;
