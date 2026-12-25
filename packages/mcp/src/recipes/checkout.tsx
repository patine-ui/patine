import { useState } from 'react';
import { StyleSheet } from 'react-native';

import {
  Alert,
  Box,
  Button,
  type ButtonStatus,
  Container,
  DescriptionList,
  EmptyState,
  Header,
  HStack,
  List,
  ListItem,
  Odometer,
  Scroll,
  Stepper,
  Text,
  VStack,
} from 'patine-ui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface Line {
  id: string;
  name: string;
  about: string;
  /** In cents: money is never a fraction */
  price: number;
  count: number;
}

const LINES: Line[] = [
  { id: 'lamp', name: 'Desk lamp', about: 'Brass, 2 m cord', price: 6400, count: 1 },
  { id: 'mug', name: 'Stoneware mug', about: 'Sand', price: 1200, count: 2 },
];
const SHIPPING = 500;

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const money = (cents: number) => usd.format(cents / 100);

interface CheckoutProps {
  /** Charges the card. Rejects when it's refused */
  onPay: (lines: Line[], total: number) => Promise<void>;
  onBack: () => void;
}

const Checkout = ({ onPay, onBack }: CheckoutProps) => {
  const insets = useSafeAreaInsets();
  const [lines, setLines] = useState(LINES);
  const [status, setStatus] = useState<ButtonStatus>('idle');
  const goods = lines.reduce((sum, { price, count }) => sum + price * count, 0);
  const total = goods + SHIPPING;

  const setCount = (id: string, count: number) =>
    setLines((all) => all.map((line) => (line.id === id ? { ...line, count } : line)).filter((line) => line.count > 0));
  const pay = async () => {
    setStatus('pending');
    try {
      await onPay(lines, total);
      setStatus('success');
    } catch {
      setStatus('error');
    }
  };

  if (lines.length === 0)
    return (
      <Box background="background" style={[styles.fill, { paddingTop: insets.top }]}>
        <Header title="Your order" onBack={onBack} />
        <EmptyState
          title="Your cart is empty"
          description="What you add in the shop waits here."
          action={<Button onPress={onBack}>Back to the shop</Button>}
        />
      </Box>
    );

  return (
    <Box background="surface" style={[styles.fill, { paddingTop: insets.top }]}>
      <Header title="Your order" onBack={onBack} />
      <Scroll>
        <Container size="sm" padding="lg">
          <VStack gap="xl">
            <List footer="Set one to 0 to take it out.">
              {lines.map(({ id, name, about, price, count }) => (
                <ListItem
                  key={id}
                  title={name}
                  description={`${about}, ${money(price)}`}
                  trailing={
                    <Stepper aria-label={`How many: ${name}`} min={0} max={9} value={count} onValueChange={(next) => setCount(id, next)} />
                  }
                />
              ))}
            </List>
            <DescriptionList
              items={[
                { term: 'Items', details: money(goods) },
                { term: 'Shipping, 3 to 5 days', details: money(SHIPPING) },
              ]}
            />
            <Alert
              open={status === 'error'}
              variant="destructive"
              title="Your bank refused the card"
              description="Nothing was charged. Try again, or use another card."
            />
          </VStack>
        </Container>
      </Scroll>
      <Box background="background" style={[styles.bar, { paddingBottom: insets.bottom + 12 }]}>
        <Container size="sm">
          <VStack gap="md">
            <HStack justify="space-between" align="center">
              <Text weight="medium">Total</Text>
              <Odometer value={total} format={money} size="xl" weight="semibold" />
            </HStack>
            <Button size="lg" status={status} statusLabels={{ pending: 'Paying', success: 'Paid', error: 'Try again' }} onPress={pay}>
              {`Pay ${money(total)}`}
            </Button>
          </VStack>
        </Container>
      </Box>
    </Box>
  );
};

const styles = StyleSheet.create({ fill: { flex: 1 }, bar: { paddingTop: 12, paddingHorizontal: 16 } });

export default Checkout;
