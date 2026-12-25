import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { Alert, Box, Button, Container, Heading, HStack, IconButton, Link, RadioGroup, Scroll, Text, VStack } from 'patine-ui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@patine-ui/icons';

/** From the store, never typed here: the price and the currency differ by country. */
const PLANS = [
  { id: 'year', name: 'A year', price: '$39.99', every: 'year', about: '$3.33 a month', trial: 7 },
  { id: 'month', name: 'A month', price: '$6.99', every: 'month', about: 'Stop any month', trial: 0 },
];

/** What they get, as things they can do. Three are enough. */
const GETS = ['Every session, also without a connection', 'A new voice each month', 'Reminders that move with your calendar'];

interface PaywallProps {
  plans?: typeof PLANS;
  /** Opens the store's sheet. False when they closed it; rejects when it failed */
  onBuy: (plan: string) => Promise<boolean>;
  onRestore: () => Promise<boolean>;
  onClose: () => void;
}

const Paywall = ({ plans = PLANS, onBuy, onRestore, onClose }: PaywallProps) => {
  const insets = useSafeAreaInsets();
  const [id, setId] = useState(plans[0].id);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string>();
  const plan = plans.find((each) => each.id === id) ?? plans[0];

  const run = async (task: () => Promise<boolean>, nothing?: string) => {
    setBusy(true);
    setProblem(undefined);
    try {
      if (await task()) onClose();
      else setProblem(nothing);
    } catch {
      setProblem('The store did not answer. You have not been charged.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Box background="background" style={[styles.fill, { paddingTop: insets.top }]}>
      {/* The way out is here from the start, and as easy to see as the way in. */}
      <HStack justify="flex-end" padding="sm">
        <IconButton aria-label="Not now" variant="ghost" onPress={onClose}>
          <Icon name="x" />
        </IconButton>
      </HStack>
      <Scroll contentContainerStyle={styles.page}>
        <Container size="sm" padding="xl" style={styles.column}>
          <VStack gap="xl">
            <Heading level={1} size="3xl">
              Keep the quiet you found
            </Heading>
            <VStack gap="md">
              {GETS.map((line) => (
                <HStack key={line} gap="md" align="flex-start">
                  <Icon name="check" size={20} />
                  <Text style={styles.line}>{line}</Text>
                </HStack>
              ))}
            </VStack>
            <RadioGroup
              aria-label="Plan"
              variant="card"
              options={plans.map(({ id: value, name, price, about }) => ({
                value,
                label: `${name}, ${price}`,
                description: about,
              }))}
              value={id}
              onValueChange={setId}
            />
            <Alert open={problem !== undefined} variant="warning" title={problem} live />
          </VStack>
        </Container>
      </Scroll>
      <Container size="sm" style={[styles.bar, { paddingBottom: insets.bottom + 12 }]}>
        <VStack gap="md">
          <Button size="lg" loading={busy} onPress={() => run(() => onBuy(plan.id))}>
            {plan.trial > 0 ? `Try ${plan.trial} days free` : `Pay ${plan.price}`}
          </Button>
          {/* What it costs and when, next to the button that agrees to it. */}
          <Text size="sm" color="textSecondary" style={styles.center}>
            {plan.trial > 0
              ? `Then ${plan.price} a ${plan.every}. Cancel before day ${plan.trial} and pay nothing.`
              : `${plan.price} a ${plan.every} until you cancel.`}
          </Text>
          <HStack gap="lg" justify="center" wrap>
            <Link size="sm" onPress={() => run(onRestore, 'We found nothing to restore on this account.')}>
              Restore a purchase
            </Link>
            <Link size="sm" href="https://example.com/terms">
              Terms
            </Link>
            <Link size="sm" href="https://example.com/privacy">
              Privacy
            </Link>
          </HStack>
        </VStack>
      </Container>
    </Box>
  );
};

const styles = StyleSheet.create({
  fill: { flex: 1 },
  page: { flexGrow: 1 },
  column: { maxWidth: 520 },
  line: { flex: 1 },
  bar: { paddingTop: 12, paddingHorizontal: 24, maxWidth: 520 },
  center: { textAlign: 'center' },
});

export default Paywall;
