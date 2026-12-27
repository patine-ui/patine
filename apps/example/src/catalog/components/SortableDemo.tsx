import { useState } from 'react';

import { ListItem, SortableHandle, SortableList, type SortableListProps } from 'patine-ui';

type DemoProps = Pick<SortableListProps<string>, 'variant' | 'activation' | 'disabled' | 'theme'>;

const STOPS = [
  { name: 'Porto', note: 'Ribeira, by the river', stay: '2 nights' },
  { name: 'Lisbon', stay: '4 nights' },
  { name: 'Lagos', note: 'Boat on Saturday', stay: '1 night' },
  { name: 'Home', stay: '3 January' },
];

/** The SortableList playground: a trip whose last stop stays last. */
export const SortableDemo = (props: DemoProps) => {
  const [items, setItems] = useState(STOPS);
  return (
    <SortableList
      {...props}
      data={items}
      onReorder={setItems}
      keyExtractor={(stop) => stop.name}
      getItemLabel={(stop) => stop.name}
      canDrag={(stop) => stop.name !== 'Home'}
      style={{ width: 340, maxWidth: '100%' }}
      renderItem={({ item }) => <ListItem title={item.name} description={item.note} value={item.stay} trailing={<SortableHandle />} />}
    />
  );
};
