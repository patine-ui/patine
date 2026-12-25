import { StyleSheet, useWindowDimensions } from 'react-native';

import { Avatar, Badge, Box, Button, Container, DescriptionList, Header, Heading, HStack, Image, Scroll, Text, VStack } from 'patine-ui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@patine-ui/icons';

/** Two columns from here: the picture beside the words rather than above them. */
const WIDE = 840;

const PLACE = {
  name: 'Harbor House',
  where: 'Horta, on the quay',
  about: 'Eight rooms over a sail loft. Breakfast is on the roof until ten, and the first boats leave below at six.',
  photo: 'https://picsum.photos/id/1015/1200/900',
  host: 'Mateo García',
  price: '$124',
  facts: [
    { term: 'Check in', details: 'From 15:00' },
    { term: 'Check out', details: 'By 11:00' },
    { term: 'Cancel', details: 'Free until 7 January' },
  ],
};

interface PlaceProps {
  place?: typeof PLACE;
  onBack: () => void;
  onBook: () => void;
}

const Place = ({ place = PLACE, onBack, onBook }: PlaceProps) => {
  const insets = useSafeAreaInsets();
  const wide = useWindowDimensions().width >= WIDE;
  return (
    <Box background="background" style={[styles.fill, { paddingTop: insets.top }]}>
      <Header title={place.name} onBack={onBack} />
      <Scroll>
        <Container size="lg" padding="lg">
          <Box direction={wide ? 'row' : 'column'} gap="xl">
            <Box flex={wide ? 1 : undefined}>
              <Image src={place.photo} alt={`${place.name} from the water`} aspectRatio={4 / 3} radius="lg" />
            </Box>
            <VStack gap="xl" style={wide && styles.words}>
              <VStack gap="sm">
                <Heading level={2} size="2xl">
                  Wake up over the boats
                </Heading>
                <Text color="textSecondary">{place.where}</Text>
              </VStack>
              <Text>{place.about}</Text>
              <HStack gap="md" align="center">
                <Avatar name={place.host} />
                <VStack>
                  <Text weight="medium">{place.host}</Text>
                  <Text size="sm" color="textSecondary">
                    Answers within an hour
                  </Text>
                </VStack>
              </HStack>
              <DescriptionList items={place.facts} dividers />
            </VStack>
          </Box>
        </Container>
      </Scroll>
      {/* The one main action stays in reach, with the price beside it. */}
      <Box background="background" style={[styles.bar, { paddingBottom: insets.bottom + 12 }]}>
        <Container size="lg">
          <HStack gap="lg" align="center" justify="space-between">
            <VStack>
              <Text size="lg" weight="semibold" font="numeric">
                {place.price}
              </Text>
              <Text size="sm" color="textSecondary">
                a night, with taxes
              </Text>
            </VStack>
            <HStack gap="sm" align="center">
              <Badge variant="success">2 rooms left</Badge>
              <Button startIcon={<Icon name="calendar" />} onPress={onBook}>
                Pick dates
              </Button>
            </HStack>
          </HStack>
        </Container>
      </Box>
    </Box>
  );
};

const styles = StyleSheet.create({ fill: { flex: 1 }, words: { flex: 1 }, bar: { paddingTop: 12, paddingHorizontal: 16 } });

export default Place;
