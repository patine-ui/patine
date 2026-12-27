import { useState } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';

import { Alert } from 'patine-ui/alert';
import { Button, type ButtonStatus } from 'patine-ui/button';
import { Card } from 'patine-ui/card';
import { Scroll } from 'patine-ui/core';
import { EmptyState } from 'patine-ui/empty';
import { Stepper } from 'patine-ui/field';
import { Header } from 'patine-ui/header';
import { Box, Container } from 'patine-ui/layout';
import { List, ListItem } from 'patine-ui/list';
import { Odometer } from 'patine-ui/odometer';
import { HStack, VStack } from 'patine-ui/stack';
import { Text } from 'patine-ui/text';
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

/** From here the total stands beside the order. */
const WIDE = 840;

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const money = (cents: number) => usd.format(cents / 100);

interface CheckoutProps {
  /** Charges the card. Rejects when it's refused */
  onPay: (lines: Line[], total: number) => Promise<void>;
  onBack: () => void;
}

const Checkout = ({ onPay, onBack }: CheckoutProps) => {
  const insets = useSafeAreaInsets();
  const wide = useWindowDimensions().width >= WIDE;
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

  /** The number this screen is about, and the button that agrees to it. */
  const paying = (
    <VStack gap="lg">
      <VStack gap="sm">
        {[
          { term: 'Items', amount: goods },
          { term: 'Shipping, 3 to 5 days', amount: SHIPPING },
        ].map(({ term, amount }) => (
          <HStack key={term} justify="space-between">
            <Text color="textSecondary">{term}</Text>
            <Text font="numeric">{money(amount)}</Text>
          </HStack>
        ))}
      </VStack>
      <VStack>
        <Text weight="medium">Total</Text>
        <Odometer value={total} format={money} size="display" weight="semibold" />
      </VStack>
      <Button size="lg" status={status} statusLabels={{ pending: 'Paying', success: 'Paid', error: 'Try again' }} onPress={pay}>
        {`Pay ${money(total)}`}
      </Button>
    </VStack>
  );

  return (
    <Box background="surface" style={[styles.fill, { paddingTop: insets.top }]}>
      <Container size="lg" padding={0}>
        <Header title="Your order" onBack={onBack} style={styles.clear} />
      </Container>
      <Scroll contentContainerStyle={styles.page}>
        <Container size="lg" padding="lg">
          <Box direction={wide ? 'row' : 'column'} gap="xl" align={wide ? 'flex-start' : 'stretch'}>
            <VStack gap="lg" style={wide && styles.lines}>
              <Alert
                open={status === 'error'}
                variant="destructive"
                title="Your bank refused the card"
                description="Nothing was charged. Try again, or use another card."
              />
              <List footer="Set one to 0 to take it out." style={styles.flush}>
                {lines.map(({ id, name, about, price, count }) => (
                  <ListItem
                    key={id}
                    title={name}
                    description={`${about}, ${money(price)}`}
                    trailing={
                      <Stepper
                        aria-label={`How many: ${name}`}
                        min={0}
                        max={9}
                        value={count}
                        onValueChange={(next) => setCount(id, next)}
                      />
                    }
                  />
                ))}
              </List>
            </VStack>
            {wide && <Card style={styles.paying}>{paying}</Card>}
          </Box>
        </Container>
      </Scroll>
      {!wide && (
        <Box background="background" style={[styles.bar, { paddingBottom: insets.bottom + 12 }]}>
          {paying}
        </Box>
      )}
    </Box>
  );
};

const styles = StyleSheet.create({
  fill: { flex: 1 },
  page: { flexGrow: 1 },
  clear: { backgroundColor: 'transparent' },
  flush: { marginHorizontal: 0 },
  lines: { flex: 3 },
  paying: { flex: 2 },
  bar: { paddingTop: 20, paddingHorizontal: 16 },
});

export default Checkout;
