// Broken on purpose, to prove the scoring: text outside Text type-checks, and crashes once drawn.
import { Button, Heading, VStack } from 'patine-ui';

const Booking = () => (
  <VStack gap="md" padding="lg">
    <Heading level={1}>Book a room</Heading>
    Guests
    <Button disabled>Reserve</Button>
  </VStack>
);

export default Booking;
