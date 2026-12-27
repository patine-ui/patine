import { useState } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';

import { Badge } from 'patine-ui/badge';
import { Card } from 'patine-ui/card';
import { Scroll, useTheme } from 'patine-ui/core';
import { Header } from 'patine-ui/header';
import { Box, Container } from 'patine-ui/layout';
import { Progress } from 'patine-ui/progress';
import { SegmentedControl } from 'patine-ui/segmented';
import { HStack, VStack } from 'patine-ui/stack';
import { Stat } from 'patine-ui/stat';
import { Table } from 'patine-ui/table';
import { Text } from 'patine-ui/text';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const WIDE = 840;
const BARS_HEIGHT = 96;

type Period = 'week' | 'month' | 'year';

const PERIODS: { label: string; value: Period }[] = [
  { label: 'Week', value: 'week' },
  { label: 'Month', value: 'month' },
  { label: 'Year', value: 'year' },
];

interface Figures {
  /** Sales, one a day, a week or a month: the last one is now */
  sales: number[];
  bars: string;
  orders: number;
  refunds: number;
  change: [number, number, number];
  than: string;
}

const FIGURES: Record<Period, Figures> = {
  week: {
    sales: [940, 1120, 860, 1310, 1240, 1660, 1180],
    bars: 'by day',
    orders: 124,
    refunds: 3,
    change: [12, 8, -2],
    than: 'last week',
  },
  month: { sales: [7420, 9180, 9210, 8310], bars: 'by week', orders: 512, refunds: 19, change: [4, 6, 3], than: 'November' },
  year: {
    sales: [28400, 26100, 31900, 30200, 33800, 36500, 32700, 29800, 37200, 39100, 43100, 34120],
    bars: 'by month',
    orders: 6140,
    refunds: 210,
    change: [21, 17, 9],
    than: '2025',
  },
};
const GOAL = 40000;

const ORDERS = [
  { id: 1042, who: 'Priya Nair', state: 'Paid', total: 88 },
  { id: 1041, who: 'Lucas Martin', state: 'Waiting', total: 246 },
  { id: 1040, who: 'Mei Lin', state: 'Refunded', total: 64 },
];
const STATE_VARIANT = { Paid: 'success', Waiting: 'warning', Refunded: 'secondary' } as const;

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
const trendOf = (change: number) => (change > 0 ? 'up' : change < 0 ? 'down' : 'neutral');

/** The answer to "how are we doing", with the brand to itself. The bars only show its shape: the words say it. */
const Sales = ({ sales, bars, change, than }: Figures) => {
  const { colors } = useTheme();
  const most = Math.max(...sales);
  return (
    <Box background="primary" radius="lg" padding="xl" gap="xl" style={styles.sales}>
      <VStack>
        <Text color="onPrimary">Sales</Text>
        <Text size="hero" weight="semibold" font="numeric" color="onPrimary" numberOfLines={1} adjustsFontSizeToFit>
          {money.format(sum(sales))}
        </Text>
        <Text color="onPrimary">
          {Math.abs(change[0])}% {change[0] < 0 ? 'less' : 'more'} than {than}
        </Text>
      </VStack>
      <HStack gap="sm" align="flex-end" role="img" aria-label={`Sales ${bars}, the last one ${money.format(sales[sales.length - 1])}`}>
        {sales.map((value, at) => (
          <Box
            // Their place in the period is what they are.
            key={at}
            radius="sm"
            style={[
              styles.bar,
              { height: (value / most) * BARS_HEIGHT, backgroundColor: colors.onPrimary },
              at < sales.length - 1 && styles.past,
            ]}
          />
        ))}
      </HStack>
    </Box>
  );
};

const Overview = ({ onOpenOrder }: { onOpenOrder: (id: number) => void }) => {
  const insets = useSafeAreaInsets();
  const wide = useWindowDimensions().width >= WIDE;
  const [period, setPeriod] = useState<Period>('week');
  const figures = FIGURES[period];
  const { orders, refunds, change, than } = figures;
  const small = [
    { label: 'Orders', value: orders.toLocaleString('en-US'), by: change[1] },
    { label: 'Refunds', value: String(refunds), by: change[2], isCost: true },
  ];
  return (
    <Box background="surface" style={[styles.fill, { paddingTop: insets.top }]}>
      <Container size="lg" padding={0}>
        <Header title="Overview" size="large" style={styles.clear} />
      </Container>
      <Scroll contentContainerStyle={[styles.page, { paddingBottom: insets.bottom + 24 }]}>
        <Container size="lg" padding="lg">
          <VStack gap="lg">
            <Box style={wide && styles.period}>
              <SegmentedControl aria-label="Period" items={PERIODS} value={period} onValueChange={setPeriod} />
            </Box>
            <Box direction={wide ? 'row' : 'column'} gap="lg">
              <Box style={wide && styles.main}>
                <Sales {...figures} />
              </Box>
              <Box direction={wide ? 'column' : 'row'} gap="lg" style={wide && styles.beside}>
                {small.map(({ label, value, by, isCost }) => (
                  <Card key={label} style={styles.fill}>
                    <Box padding="lg">
                      <Stat
                        label={label}
                        value={value}
                        change={`${Math.abs(by)}%`}
                        trend={trendOf(by)}
                        invertTrend={isCost}
                        description={`vs ${than}`}
                      />
                    </Box>
                  </Card>
                ))}
              </Box>
            </Box>
            <Box direction={wide ? 'row' : 'column'} gap="lg" align={wide ? 'flex-start' : 'stretch'}>
              <Box style={wide && styles.main}>
                <Card title="Latest orders">
                  <Table
                    aria-label="Latest orders"
                    data={ORDERS}
                    onRowPress={({ id }) => onOpenOrder(id)}
                    columns={[
                      { key: 'who', title: 'Customer', rowHeader: true, flex: 2 },
                      {
                        key: 'state',
                        title: 'State',
                        flex: 1.6,
                        render: ({ state }) => <Badge variant={STATE_VARIANT[state as keyof typeof STATE_VARIANT]}>{state}</Badge>,
                      },
                      { key: 'total', title: 'Total', align: 'end', accessor: ({ total }) => money.format(total) },
                    ]}
                  />
                </Card>
              </Box>
              <Box style={wide && styles.beside}>
                <Card title="December goal" description={`${money.format(sum(FIGURES.month.sales))} of ${money.format(GOAL)}`}>
                  <Progress aria-label="December goal" value={sum(FIGURES.month.sales)} max={GOAL} />
                </Card>
              </Box>
            </Box>
          </VStack>
        </Container>
      </Scroll>
    </Box>
  );
};

const styles = StyleSheet.create({
  fill: { flex: 1 },
  page: { flexGrow: 1 },
  clear: { backgroundColor: 'transparent' },
  period: { width: 320 },
  main: { flex: 2 },
  beside: { flex: 1 },
  sales: { justifyContent: 'space-between' },
  bar: { flex: 1, borderRadius: 6 },
  past: { opacity: 0.45 },
});

export default Overview;
