import { AlertDialog, Button, Card, Heading, SegmentedControl, Switch, VStack } from 'patine-ui';

const THEMES = ['Light', 'Dark', 'System'].map((label) => ({
  label,
  value: label,
}));

const Settings = () => (
  <VStack gap="md" padding="lg">
    <Heading level={1}>Settings</Heading>
    <Card title="Notifications">
      <Switch label="Push" defaultChecked />
      <Switch label="Email digest" />
    </Card>
    <SegmentedControl aria-label="Theme" items={THEMES} defaultValue="System" />
    <AlertDialog
      trigger={<Button variant="destructive">Delete account</Button>}
      title="Delete your account?"
      description="This can't be undone."
      confirmLabel="Delete"
      destructive
    />
  </VStack>
);

export default Settings;
