import { useCallback, useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';

import {
  Alert,
  Badge,
  Box,
  Button,
  Container,
  EmptyState,
  Header,
  HStack,
  IconButton,
  List,
  ListItem,
  Scroll,
  SearchField,
  Skeleton,
  SwipeableRow,
  toast,
  VStack,
} from 'patine-ui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@patine-ui/icons';

interface Trip {
  id: string;
  title: string;
  when: string;
  isSoon?: boolean;
}

const TRIPS: Trip[] = [
  { id: 'faial', title: 'Sailing around Faial', when: '9 to 14 January', isSoon: true },
  { id: 'kyoto', title: 'Kyoto on foot', when: '2 to 11 March' },
  { id: 'atlas', title: 'Two huts in the Atlas', when: '18 to 21 April' },
];

type Status = 'loading' | 'failed' | 'ready';

interface TripsProps {
  /** Your request. Rejects when it fails */
  load?: () => Promise<Trip[]>;
  onOpen: (id: string) => void;
  onAdd: () => void;
}

const loadSample = async () => TRIPS;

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
      <Header
        title="Trips"
        size="large"
        actions={
          <IconButton aria-label="Plan a trip" variant="ghost" onPress={onAdd}>
            <Icon name="plus" />
          </IconButton>
        }
      />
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
                  <List>
                    {shown.map((trip) => (
                      <SwipeableRow
                        key={trip.id}
                        trailingActions={[{ label: 'Remove', variant: 'destructive', onPress: () => remove(trip) }]}
                      >
                        <ListItem
                          title={trip.title}
                          description={trip.when}
                          trailing={
                            trip.isSoon ? (
                              <HStack gap="sm" align="center">
                                <Badge>In 2 weeks</Badge>
                              </HStack>
                            ) : undefined
                          }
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

const styles = StyleSheet.create({ fill: { flex: 1 }, page: { flexGrow: 1 } });

export default Trips;
