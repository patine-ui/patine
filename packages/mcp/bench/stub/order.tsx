// Broken on purpose, to prove the scoring: a prop and a value that don't exist, which type-checking and `check` both catch.
import { Button, Heading, TextField, VStack } from 'patine-ui';

const Order = () => (
  <VStack gap="md" padding="lg">
    <Heading level={1}>Your order</Heading>
    <TextField label="Promo code" hint="From your email" />
    <Button variant="tertiary">Apply</Button>
    <Heading level={2}>Total</Heading>
    <Button>Place order</Button>
  </VStack>
);

export default Order;
