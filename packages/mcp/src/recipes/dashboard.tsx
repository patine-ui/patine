import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { Badge, Box, Card, Container, Grid, Header, Progress, Scroll, SegmentedControl, Stat, Table, VStack } from 'patine-ui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Period = 'week' | 'month' | 'year';

const PERIODS: { label: string; value: Period }[] = [
  { label: 'Week', value: 'week' },
  { label: 'Month', value: 'month' },
  { label: 'Year', value: 'year' },
];

/** The figures of each period, with what they are compared to. Costs and refunds going up is bad: `isCost`. */
const FIGURES: Record<Period, { sales: number; orders: number; refunds: number; change: [number, number, number]; than: string }> = {
  week: { sales: 8310, orders: 124, refunds: 3, change: [12, 8, -2], than: 'last week' },
  month: { sales: 34120, orders: 512, refunds: 19, change: [4, 6, 3], than: 'November' },
  year: { sales: 402880, orders: 6140, refunds: 210, change: [21, 17, 9], than: '2025' },
};
const GOAL = 40000;

const ORDERS = [
  { id: 1042, who: 'Priya Nair', state: 'Paid', total: 88 },
  { id: 1041, who: 'Lucas Martin', state: 'Waiting', total: 246 },
  { id: 1040, who: 'Mei Lin', state: 'Refunded', total: 64 },
];
const STATE_VARIANT = { Paid: 'success', Waiting: 'warning', Refunded: 'secondary' } as const;

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const trendOf = (change: number) => (change > 0 ? 'up' : change < 0 ? 'down' : 'neutral');

const Overview = ({ onOpenOrder }: { onOpenOrder: (id: number) => void }) => {
  const insets = useSafeAreaInsets();
  const [period, setPeriod] = useState<Period>('week');
  const { sales, orders, refunds, change, than } = FIGURES[period];
  const figures = [
    { label: 'Sales', value: money.format(sales), change: change[0] },
    { label: 'Orders', value: orders.toLocaleString('en-US'), change: change[1] },
    { label: 'Refunds', value: String(refunds), change: change[2], isCost: true },
  ];
  return (
    <Box background="surface" style={[styles.fill, { paddingTop: insets.top }]}>
      <Header title="Overview" />
      <Scroll contentContainerStyle={[styles.page, { paddingBottom: insets.bottom + 24 }]}>
        <Container size="lg" padding="lg">
          <VStack gap="lg">
            <SegmentedControl aria-label="Period" items={PERIODS} value={period} onValueChange={setPeriod} />
            <Grid minColumnWidth={220} gap="md">
              {figures.map(({ label, value, change: by, isCost }) => (
                <Card key={label}>
                  <Box padding="lg">
                    <Stat
                      label={label}
                      value={value}
                      change={`${Math.abs(by)}%`}
                      trend={trendOf(by)}
                      invertTrend={isCost}
                      description={`than ${than}`}
                    />
                  </Box>
                </Card>
              ))}
            </Grid>
            <Card title="December goal" description={`${money.format(FIGURES.month.sales)} of ${money.format(GOAL)}`}>
              <Progress aria-label="December goal" value={FIGURES.month.sales} max={GOAL} />
            </Card>
            <Card title="Latest orders">
              <Table
                caption="Latest orders"
                data={ORDERS}
                onRowPress={({ id }) => onOpenOrder(id)}
                columns={[
                  { key: 'who', title: 'Customer', rowHeader: true, flex: 2 },
                  {
                    key: 'state',
                    title: 'State',
                    flex: 1.4,
                    render: ({ state }) => <Badge variant={STATE_VARIANT[state as keyof typeof STATE_VARIANT]}>{state}</Badge>,
                  },
                  { key: 'total', title: 'Total', align: 'end', accessor: ({ total }) => money.format(total) },
                ]}
              />
            </Card>
          </VStack>
        </Container>
      </Scroll>
    </Box>
  );
};

const styles = StyleSheet.create({ fill: { flex: 1 }, page: { flexGrow: 1 } });

export default Overview;
