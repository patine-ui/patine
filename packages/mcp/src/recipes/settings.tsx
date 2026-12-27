import { useState } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';

import { Avatar } from 'patine-ui/avatar';
import { type ColorScheme, Scroll } from 'patine-ui/core';
import { AlertDialog, Dialog } from 'patine-ui/dialog';
import { Header } from 'patine-ui/header';
import { Box, Container } from 'patine-ui/layout';
import { List, ListItem } from 'patine-ui/list';
import { SegmentedControl } from 'patine-ui/segmented';
import { VStack } from 'patine-ui/stack';
import { Switch } from 'patine-ui/switch';
import { Text } from 'patine-ui/text';
import { TextField } from 'patine-ui/textfield';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@patine-ui/icons';

const SCHEMES: { label: string; value: ColorScheme }[] = [
  { label: 'Automatic', value: 'auto' },
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
];

/** From here, who they are and how it looks stand beside the rest. */
const WIDE = 840;

interface SettingsProps {
  /** The same value PatineProvider gets as `colorScheme`, so the choice changes the app */
  scheme: ColorScheme;
  onSchemeChange: (scheme: ColorScheme) => void;
  onSignOut: () => void;
}

const Settings = ({ scheme, onSchemeChange, onSignOut }: SettingsProps) => {
  const insets = useSafeAreaInsets();
  const wide = useWindowDimensions().width >= WIDE;
  const [name, setName] = useState('Ana Ribeiro');
  const [draft, setDraft] = useState(name);
  const [push, setPush] = useState(true);
  const [sound, setSound] = useState(false);
  const [leaving, setLeaving] = useState(false);

  return (
    <Box background="surface" style={[styles.fill, { paddingTop: insets.top }]}>
      <Container size={wide ? 'lg' : 'sm'} padding={0}>
        <Header title="Settings" size="large" style={styles.clear} />
      </Container>
      <Scroll contentContainerStyle={[styles.page, { paddingBottom: insets.bottom + 24 }]}>
        <Container size={wide ? 'lg' : 'sm'} padding="lg">
          <Box direction={wide ? 'row' : 'column'} gap={wide ? 48 : 'xl'}>
            <VStack gap="xl" style={wide && styles.fill}>
              <Dialog
                title="Your name"
                trigger={
                  <ListItem
                    title={name}
                    description="ana@example.com"
                    leading={<Avatar name={name} size="lg" />}
                    showChevron
                    onPress={() => setDraft(name)}
                  />
                }
                actions={[
                  { label: 'Cancel', variant: 'outline' },
                  { label: 'Save', disabled: draft.trim() === '', onPress: () => setName(draft.trim()) },
                ]}
              >
                <TextField label="Name" value={draft} onValueChange={setDraft} autoComplete="name" />
              </Dialog>

              <VStack gap="sm">
                <Text size="sm" weight="medium" color="textSecondary">
                  Appearance
                </Text>
                <SegmentedControl aria-label="Appearance" items={SCHEMES} value={scheme} onValueChange={onSchemeChange} />
              </VStack>
            </VStack>
            <VStack gap="xl" style={wide && styles.main}>
              <List
                style={styles.flush}
                title="Notifications"
                footer={push ? 'About replies and trips that change.' : 'You will hear nothing until you turn them on.'}
              >
                <ListItem
                  title="Push notifications"
                  leading={<Icon name="bell" />}
                  trailing={<Switch aria-label="Push notifications" checked={push} onCheckedChange={setPush} />}
                />
                <ListItem
                  title="Play a sound"
                  leading={<Icon name="volume" />}
                  disabled={!push}
                  trailing={<Switch aria-label="Play a sound" checked={push && sound} disabled={!push} onCheckedChange={setSound} />}
                />
              </List>

              <List title="Help" style={styles.flush}>
                <ListItem title="Write to us" leading={<Icon name="mail" />} href="mailto:help@example.com" />
                <ListItem title="Privacy policy" leading={<Icon name="shield" />} href="https://example.com/privacy" external />
              </List>

              <List style={styles.flush}>
                <ListItem title="Sign out" destructive leading={<Icon name="logOut" />} onPress={() => setLeaving(true)} />
              </List>
            </VStack>
          </Box>
        </Container>
      </Scroll>
      <AlertDialog
        open={leaving}
        onOpenChange={setLeaving}
        title="Sign out of this phone?"
        description="Your trips stay in your account."
        confirmLabel="Sign out"
        destructive
        onConfirm={onSignOut}
      />
    </Box>
  );
};

const styles = StyleSheet.create({
  fill: { flex: 1 },
  main: { flex: 1.5 },
  page: { flexGrow: 1 },
  clear: { backgroundColor: 'transparent' },
  flush: { marginHorizontal: 0 },
});

export default Settings;
