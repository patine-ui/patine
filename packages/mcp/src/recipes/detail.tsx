import { StyleSheet, useWindowDimensions } from 'react-native';

import { Button } from 'patine-ui/button';
import { Scroll } from 'patine-ui/core';
import { DescriptionList } from 'patine-ui/descriptions';
import { Header } from 'patine-ui/header';
import { Image } from 'patine-ui/image';
import { Box, Container } from 'patine-ui/layout';
import { HStack, VStack } from 'patine-ui/stack';
import { Heading, Text } from 'patine-ui/text';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** Two columns from here: the picture beside the words rather than above them. */
const WIDE = 840;

const PLACE = {
  name: 'Fjord Cabins',
  line: 'Sleep beside the fjord',
  where: 'Two hours on foot from the road',
  about: 'Four bunks, one stove, and the fjord outside the door. Bring food. Water comes from the stream behind it.',
  photo: 'https://patine.dev/photos/fjord-cabins.webp',
  alt: 'Red cabins by a fjord, between steep cliffs',
  price: '$64',
  facts: [
    { term: 'Check in', details: 'From 15:00' },
    { term: 'Check out', details: 'By 11:00' },
    { term: 'Free bunks', details: '2 in January' },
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
  /** The one main action, with the price beside it. */
  const booking = (
    <HStack gap="lg" align="center" justify="space-between">
      <VStack>
        <Text size="2xl" weight="semibold" font="numeric">
          {place.price}
        </Text>
        <Text size="sm" color="textSecondary">
          a night, with taxes
        </Text>
      </VStack>
      <Button size="lg" onPress={onBook}>
        Pick dates
      </Button>
    </HStack>
  );
  return (
    <Box background="background" style={[styles.fill, { paddingTop: insets.top }]}>
      <Container size="xl" padding={0}>
        <Header title={place.name} onBack={onBack} />
      </Container>
      <Scroll contentContainerStyle={styles.page}>
        <Container size="xl" padding="lg">
          <Box direction={wide ? 'row' : 'column'} gap={wide ? 48 : 'xl'}>
            <Box style={wide && styles.picture}>
              <Image src={place.photo} alt={place.alt} aspectRatio={wide ? 1 : 4 / 3} radius="lg" />
            </Box>
            <VStack gap="xl" style={wide && styles.words}>
              <VStack gap="sm">
                <Heading level={2} size={wide ? 'display' : '3xl'}>
                  {place.line}
                </Heading>
                <Text color="textSecondary">{place.where}</Text>
              </VStack>
              <Text>{place.about}</Text>
              <DescriptionList items={place.facts} dividers />
              {wide && booking}
            </VStack>
          </Box>
        </Container>
      </Scroll>
      {/* On a phone it stays in reach of the thumb. */}
      {!wide && <Box style={[styles.bar, { paddingBottom: insets.bottom + 12 }]}>{booking}</Box>}
    </Box>
  );
};

const styles = StyleSheet.create({
  fill: { flex: 1 },
  page: { flexGrow: 1 },
  picture: { flex: 6 },
  words: { flex: 5, justifyContent: 'center' },
  bar: { paddingTop: 12, paddingHorizontal: 16 },
});

export default Place;
