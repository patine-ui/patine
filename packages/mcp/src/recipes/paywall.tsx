import { useState } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';

import { Alert } from 'patine-ui/alert';
import { Button, Link } from 'patine-ui/button';
import { Scroll, useTheme } from 'patine-ui/core';
import { IconButton } from 'patine-ui/iconbutton';
import { Box } from 'patine-ui/layout';
import { RadioGroup } from 'patine-ui/radio';
import { HStack, VStack } from 'patine-ui/stack';
import { Heading, Text } from 'patine-ui/text';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@patine-ui/icons';

/** From here what they get stands beside what it costs. */
const WIDE = 840;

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
  const { colors } = useTheme();
  const wide = useWindowDimensions().width >= WIDE;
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
    <Box background="background" style={[styles.fill, wide && styles.side]}>
      <Scroll style={styles.fill} contentContainerStyle={[styles.page, wide && styles.side]}>
        {/* The brand has this one area to itself, edge to edge. */}
        <Box background="primary" style={[styles.panel, wide && styles.widePanel, { paddingTop: insets.top + 72 }]}>
          <VStack gap="xl">
            <Heading level={1} size={wide ? 'hero' : 'display'} color="onPrimary">
              Keep the quiet you found
            </Heading>
            <VStack gap="md">
              {GETS.map((line) => (
                <HStack key={line} gap="md" align="flex-start">
                  <Icon name="check" size={20} color={colors.onPrimary} />
                  <Text color="onPrimary" style={styles.fill}>
                    {line}
                  </Text>
                </HStack>
              ))}
            </VStack>
          </VStack>
        </Box>
        <VStack gap="lg" style={[styles.plans, wide && styles.widePlans, { paddingBottom: insets.bottom + 16 }]}>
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
          <Button size="lg" loading={busy} onPress={() => run(() => onBuy(plan.id))}>
            {plan.trial > 0 ? `Try ${plan.trial} days free` : `Pay ${plan.price}`}
          </Button>
          {/* What it costs and when, next to the button that agrees to it. */}
          <Text size="sm" color="textSecondary">
            {plan.trial > 0
              ? `Then ${plan.price} a ${plan.every}. Cancel in the first ${plan.trial} days and pay nothing.`
              : `${plan.price} a ${plan.every} until you cancel.`}
          </Text>
          <HStack gap="lg" wrap>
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
      </Scroll>
      {/* The way out is here from the start, and as easy to see as the way in. */}
      <Box style={[styles.close, { top: insets.top + 8 }]}>
        <IconButton aria-label="Not now" variant="ghost" onPress={onClose}>
          <Icon name="x" color={wide ? colors.text : colors.onPrimary} />
        </IconButton>
      </Box>
    </Box>
  );
};

const styles = StyleSheet.create({
  fill: { flex: 1 },
  side: { flexDirection: 'row' },
  page: { flexGrow: 1 },
  close: { position: 'absolute', end: 16 },
  panel: { flexGrow: 1, justifyContent: 'flex-end', paddingHorizontal: 24, paddingBottom: 32 },
  widePanel: { flex: 1, padding: 64 },
  plans: { paddingTop: 24, paddingHorizontal: 24 },
  widePlans: { flex: 1, maxWidth: 560, justifyContent: 'center', paddingHorizontal: 64 },
});

export default Paywall;
