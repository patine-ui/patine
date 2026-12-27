import { Badge, Heading, HStack, Progress, SegmentedControl, Stat, Table, Text, VStack } from 'patine-ui';

const PERIODS = ['Week', 'Month', 'Year'].map((label) => ({
  label,
  value: label,
}));
const ORDERS = [
  { id: '1', customer: 'Maya Chen', status: 'Paid', amount: '$120' },
  { id: '2', customer: 'Luca Rossi', status: 'Pending', amount: '$48' },
];

const Overview = () => (
  <VStack gap="md" padding="lg">
    <Heading level={1}>Overview</Heading>
    <SegmentedControl aria-label="Period" items={PERIODS} defaultValue="Month" />
    <HStack gap="md">
      <Stat label="Revenue" value="$12,400" change="+12.5%" />
      <Stat label="Orders" value="318" change="+4%" />
      <Stat label="Refunds" value="6" change="-2%" invertTrend />
    </HStack>
    <Text>Monthly goal</Text>
    <Progress value={62} aria-label="Monthly goal" />
    <Table
      columns={[
        { key: 'customer', title: 'Customer' },
        { key: 'status', title: 'Status', render: (row) => <Badge>{row.status}</Badge> },
        { key: 'amount', title: 'Amount', align: 'end' },
      ]}
      data={ORDERS}
      keyExtractor={(row) => row.id}
    />
  </VStack>
);

export default Overview;
