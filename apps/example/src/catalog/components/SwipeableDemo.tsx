import { List, ListItem, SwipeableRow, type SwipeableRowProps } from 'patine-ui';

const MAIL = [
  { from: 'Kenji Sato', about: 'The boat is ready', at: '09:12' },
  { from: 'Sofia Rossi', about: 'Photos from Saturday', at: '08:40' },
  { from: 'Omar Haddad', about: 'Lunch on Friday?', at: 'Tue' },
];

type DemoProps = Pick<SwipeableRowProps, 'fullSwipe' | 'disabled' | 'theme'>;

/** The SwipeableRow playground: a short inbox in a List. */
export const SwipeableDemo = (props: DemoProps) => (
  <List style={{ marginHorizontal: 0, width: 340, maxWidth: '100%' }}>
    {MAIL.map(({ from, about, at }) => (
      <SwipeableRow
        key={from}
        {...props}
        leadingActions={[{ label: 'Pin', variant: 'primary', onPress: () => {} }]}
        trailingActions={[
          { label: 'Delete', variant: 'destructive', onPress: () => {} },
          { label: 'Archive', onPress: () => {} },
        ]}
      >
        <ListItem title={from} description={about} value={at} />
      </SwipeableRow>
    ))}
  </List>
);
