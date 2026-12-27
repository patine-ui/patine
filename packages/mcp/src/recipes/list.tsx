import { useCallback, useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';

import { Alert } from 'patine-ui/alert';
import { Button } from 'patine-ui/button';
import { Scroll } from 'patine-ui/core';
import { EmptyState } from 'patine-ui/empty';
import { Header } from 'patine-ui/header';
import { IconButton } from 'patine-ui/iconbutton';
import { Box, Container } from 'patine-ui/layout';
import { List, ListItem } from 'patine-ui/list';
import { Skeleton } from 'patine-ui/skeleton';
import { VStack } from 'patine-ui/stack';
import { SwipeableRow } from 'patine-ui/swipeable';
import { Text } from 'patine-ui/text';
import { SearchField } from 'patine-ui/textfield';
import { toast } from 'patine-ui/toast';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@patine-ui/icons';

interface Trip {
  id: string;
  title: string;
  /** The first day, which is what people look for */
  day: number;
  month: string;
  about: string;
}

const TRIPS: Trip[] = [
  { id: 'faial', title: 'Sailing around Faial', day: 9, month: 'Jan', about: '5 days, with Kenji and Sofia' },
  { id: 'kyoto', title: 'Kyoto on foot', day: 2, month: 'Mar', about: '9 days, alone' },
  { id: 'atlas', title: 'Two huts in the Atlas', day: 18, month: 'Apr', about: '4 days, 2 beds still to book' },
  { id: 'milan', title: "Sofia's wedding", day: 30, month: 'May', about: '2 days, Milan' },
];

type Status = 'loading' | 'failed' | 'ready';

interface TripsProps {
  /** Your request. Rejects when it fails */
  load?: () => Promise<Trip[]>;
  onOpen: (id: string) => void;
  onAdd: () => void;
}

const loadSample = async () => TRIPS;

/** The date as a calendar's leaf: the rows are told apart by it. */
const Day = ({ trip }: { trip: Trip }) => (
  <VStack align="center" style={styles.day}>
    <Text size="xl" weight="semibold" font="numeric" color="primaryText">
      {trip.day}
    </Text>
    <Text size="xs" weight="medium" color="textSecondary">
      {trip.month}
    </Text>
  </VStack>
);

/** Rows in the shape and height of the real ones, so nothing jumps when they arrive. */
const Waiting = () => (
  <VStack gap="lg" padding="lg" aria-busy aria-label="Loading trips">
    {['60%', '45%', '70%', '50%'].map((width) => (
      <VStack key={width} gap="sm">
        <Skeleton width={width as `${number}%`} height={16} />
        <Skeleton width="35%" height={12} />
      </VStack>
    ))}
  </VStack>
);

const Trips = ({ load = loadSample, onOpen, onAdd }: TripsProps) => {
  const insets = useSafeAreaInsets();
  const [status, setStatus] = useState<Status>('loading');
  const [trips, setTrips] = useState<Trip[]>([]);
  const [query, setQuery] = useState('');

  const refresh = useCallback(() => {
    setStatus('loading');
    load().then(
      (found) => {
        setTrips(found);
        setStatus('ready');
      },
      () => setStatus('failed')
    );
  }, [load]);
  useEffect(refresh, [refresh]);

  const remove = (trip: Trip) => {
    const before = trips;
    setTrips(trips.filter(({ id }) => id !== trip.id));
    toast(`Removed ${trip.title}`, { action: { label: 'Undo', onPress: () => setTrips(before) } });
  };

  const shown = trips.filter(({ title }) => title.toLowerCase().includes(query.trim().toLowerCase()));
  const plan = <Button onPress={onAdd}>Plan a trip</Button>;

  return (
    <Box background="background" style={[styles.fill, { paddingTop: insets.top }]}>
      <Container size="sm" padding={0}>
        <Header
          title="Trips"
          size="large"
          actions={
            <IconButton aria-label="Plan a trip" variant="ghost" onPress={onAdd}>
              <Icon name="plus" />
            </IconButton>
          }
        />
      </Container>
      <Scroll contentContainerStyle={[styles.page, { paddingBottom: insets.bottom + 24 }]} keyboardShouldPersistTaps="handled">
        <Container size="sm" padding="lg">
          <VStack gap="lg">
            {status === 'loading' && <Waiting />}
            {status === 'failed' && (
              <Alert
                variant="destructive"
                title="Your trips did not load"
                description="Check the connection. Nothing was lost."
                action={
                  <Button size="sm" variant="outline" onPress={refresh}>
                    Try again
                  </Button>
                }
              />
            )}
            {status === 'ready' && trips.length === 0 && (
              <EmptyState title="No trips yet" description="The ones you plan show up here." action={plan} />
            )}
            {status === 'ready' && trips.length > 0 && (
              <>
                <SearchField value={query} onValueChange={setQuery} placeholder="Search your trips" />
                {shown.length === 0 ? (
                  <EmptyState
                    title={`Nothing called "${query.trim()}"`}
                    description="Look for part of the name."
                    action={
                      <Button variant="outline" onPress={() => setQuery('')}>
                        Show all trips
                      </Button>
                    }
                  />
                ) : (
                  <List style={styles.flush}>
                    {shown.map((trip) => (
                      <SwipeableRow
                        key={trip.id}
                        trailingActions={[{ label: 'Remove', variant: 'destructive', onPress: () => remove(trip) }]}
                      >
                        <ListItem
                          title={trip.title}
                          description={trip.about}
                          leading={<Day trip={trip} />}
                          // The bar at the row's end already says there is more.
                          showChevron={false}
                          onPress={() => onOpen(trip.id)}
                        />
                      </SwipeableRow>
                    ))}
                  </List>
                )}
              </>
            )}
          </VStack>
        </Container>
      </Scroll>
    </Box>
  );
};

const styles = StyleSheet.create({ day: { width: 40 }, flush: { marginHorizontal: 0 }, fill: { flex: 1 }, page: { flexGrow: 1 } });

export default Trips;
