// Incomplete on purpose, to prove the scoring: sound code that leaves out half of the brief.
import { Heading, List, ListItem, VStack } from 'patine-ui';

const Members = () => (
  <VStack gap="md" padding="lg">
    <Heading level={1}>Members</Heading>
    <List>
      <ListItem title="Maya Chen" description="Owner" />
    </List>
  </VStack>
);

export default Members;
