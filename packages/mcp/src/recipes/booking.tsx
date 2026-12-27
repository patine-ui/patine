import { type ComponentRef, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, type ScrollView, StyleSheet, useWindowDimensions } from 'react-native';

import { Alert } from 'patine-ui/alert';
import { Button, type ButtonStatus } from 'patine-ui/button';
import { WeekStrip } from 'patine-ui/calendar';
import { Scroll, useTheme } from 'patine-ui/core';
import { IconButton } from 'patine-ui/iconbutton';
import { Box } from 'patine-ui/layout';
import { ChipGroup } from 'patine-ui/segmented';
import { VStack } from 'patine-ui/stack';
import { Heading, Text } from 'patine-ui/text';
import { TextField } from 'patine-ui/textfield';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@patine-ui/icons';

/** From here the choice stands beside the choosing. */
const WIDE = 840;

const PARTY = [1, 2, 3, 4, 5, 6, 7, 8].map((value) => ({
  label: String(value),
  value,
}));

interface Sitting {
  name: string;
  times: { label: string; value: string; disabled?: boolean }[];
}

const at = (value: string, disabled = false) => ({
  label: value,
  value,
  disabled,
});
/** From your server, for the day and the party. A full time stays in its place, off. */
const SITTINGS: Sitting[] = [
  { name: 'Lunch', times: [at('12:00'), at('12:30', true), at('13:00'), at('13:30'), at('14:00')] },
  { name: 'Dinner', times: [at('18:00'), at('18:30'), at('19:00', true), at('19:30'), at('20:00'), at('20:30')] },
];

const tomorrow = () => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
};
const inWords = (day: Date) => day.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });

export interface Booking {
  party: number;
  day: Date;
  time: string;
  name: string;
  phone: string;
}

interface BookTableProps {
  sittingsFor?: (day: Date, party: number) => Sitting[];
  /** Rejects when it failed, or when somebody was faster */
  onBook: (booking: Booking) => Promise<void>;
  onClose: () => void;
}

const BookTable = ({ sittingsFor = () => SITTINGS, onBook, onClose }: BookTableProps) => {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const wide = useWindowDimensions().width >= WIDE;
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const [first] = useState(tomorrow);
  const [party, setParty] = useState(2);
  const [day, setDay] = useState(first);
  const [time, setTime] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [asked, setAsked] = useState(false);
  const [status, setStatus] = useState<ButtonStatus>('idle');
  const booked = status === 'success';

  const book = async () => {
    setAsked(true);
    if (!time || !name.trim() || !phone.trim()) return;
    setStatus('pending');
    try {
      await onBook({ party, day, time, name: name.trim(), phone: phone.trim() });
      setStatus('success');
    } catch {
      setStatus('error');
    }
  };
  /** Another day or party has other times, so the one they had is let go. */
  const change = (next: () => void) => {
    next();
    setTime(null);
    setStatus('idle');
  };

  const button = (
    <Button size="lg" disabled={!time} status={status} statusLabels={{ pending: 'Booking', error: 'Try again' }} onPress={book}>
      {time ? `Book ${time} for ${party}` : 'Pick a time'}
    </Button>
  );

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.fill}>
      <Box background="background" style={[styles.fill, wide && styles.side]}>
        <Scroll
          ref={scroll}
          // A time brings two fields under the fold: they are shown, not left to be found.
          onContentSizeChange={() => time && scroll.current?.scrollToEnd()}
          keyboardShouldPersistTaps="handled"
          style={styles.fill}
          contentContainerStyle={[styles.page, wide && styles.side]}
        >
          {/* The booking is the picture: every touch changes it, and once made it has the page to itself. */}
          <Box background="primary" style={[styles.panel, (wide || booked) && styles.widePanel, { paddingTop: insets.top + 72 }]}>
            <VStack gap="sm" aria-live="polite">
              {booked && <Text color="onPrimary">Booked. We keep it for 15 minutes.</Text>}
              <Heading level={1} size={wide ? 'hero' : 'display'} color="onPrimary">
                {`Table for ${party}\n${inWords(day)}\n${time ?? 'At what time?'}`}
              </Heading>
            </VStack>
            {booked && (
              <Button variant="secondary" size="lg" onPress={onClose} style={wide && styles.done}>
                Done
              </Button>
            )}
          </Box>
          {!booked && (
            <VStack gap="xl" style={[styles.choices, wide && styles.wideChoices]}>
              <VStack gap="sm">
                <Text weight="semibold">People</Text>
                <ChipGroup aria-label="People" items={PARTY} value={party} onValueChange={(next) => change(() => setParty(next))} />
              </VStack>
              <WeekStrip minDate={first} value={day} onValueChange={(next) => change(() => setDay(next))} />
              {sittingsFor(day, party).map((sitting) => (
                <VStack key={sitting.name} gap="sm">
                  <Text weight="semibold">{sitting.name}</Text>
                  <ChipGroup aria-label={sitting.name} items={sitting.times} value={time} onValueChange={setTime} />
                </VStack>
              ))}
              {/* Asked once there is something to keep for them. */}
              {time && (
                <>
                  <TextField
                    label="Name"
                    autoComplete="name"
                    value={name}
                    onValueChange={setName}
                    error={asked && !name.trim() ? 'Whose table is it?' : undefined}
                  />
                  <TextField
                    label="Phone"
                    helperText="Only if something changes"
                    autoComplete="tel"
                    keyboardType="phone-pad"
                    value={phone}
                    onValueChange={setPhone}
                    error={asked && !phone.trim() ? 'So we can reach you' : undefined}
                  />
                </>
              )}
              <Alert open={status === 'error'} variant="warning" title="Not booked. Try again, or pick another time." live />
              {wide && button}
            </VStack>
          )}
        </Scroll>
        {!wide && !booked && <Box style={[styles.bar, { paddingBottom: insets.bottom + 12 }]}>{button}</Box>}
        <Box style={[styles.close, { top: insets.top + 8 }]}>
          <IconButton aria-label="Back" variant="ghost" onPress={onClose}>
            <Icon name="chevronLeft" color={colors.onPrimary} />
          </IconButton>
        </Box>
      </Box>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  fill: { flex: 1 },
  side: { flexDirection: 'row' },
  page: { flexGrow: 1 },
  close: { position: 'absolute', start: 12 },
  panel: { justifyContent: 'flex-end', gap: 32, paddingHorizontal: 24, paddingBottom: 24 },
  widePanel: { flex: 1, padding: 48 },
  done: { alignSelf: 'flex-start' },
  choices: { padding: 24 },
  wideChoices: { flex: 1, maxWidth: 600, justifyContent: 'center', padding: 64 },
  bar: { paddingTop: 12, paddingHorizontal: 24 },
});

export default BookTable;
