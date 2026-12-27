import { useState } from 'react';
import { Text } from 'react-native';

import { fireEvent, render, screen } from '@testing-library/react-native';

import * as a11y from '@/core/a11y/a11y.utils';
import { SortableList } from './SortableList';

jest.mock('@/core/core.constants', () => ({
  ...jest.requireActual('@/core/core.constants'),
  IS_WEB: true,
}));

const List = ({ onReorder }: { onReorder: (items: string[]) => void }) => {
  const [items, setItems] = useState(['Milk', 'Eggs', 'Bread']);
  return (
    <SortableList
      data={items}
      keyExtractor={(item) => item}
      getItemLabel={(item) => item}
      canDrag={(item) => item !== 'Bread'}
      renderItem={({ item, isActive }) => <Text>{isActive ? `${item} up` : item}</Text>}
      onReorder={(next) => {
        onReorder(next);
        setItems(next);
      }}
    />
  );
};

const setup = async () => {
  const onReorder = jest.fn();
  await render(<List onReorder={onReorder} />);
  const press = (item: string, key: string) =>
    fireEvent(screen.getByLabelText(item), 'keyDown', {
      nativeEvent: { key },
      preventDefault: jest.fn(),
      stopPropagation: jest.fn(),
    });
  return {
    onReorder,
    press,
  };
};

describe('SortableList, by keys', () => {
  it('picks a row up, moves it and puts it down, and says each', async () => {
    const say = jest.spyOn(a11y, 'announce');
    const { onReorder, press } = await setup();
    await press('Milk', 'ArrowDown');
    expect(onReorder).not.toHaveBeenCalled();
    await press('Milk', ' ');
    expect(screen.getByText('Milk up')).toBeTruthy();
    await press('Milk', 'ArrowDown');
    expect(onReorder).toHaveBeenLastCalledWith(['Eggs', 'Milk', 'Bread']);
    await press('Milk', 'Enter');
    expect(screen.queryByText('Milk up')).toBeNull();
    expect(say.mock.calls.map(([text]) => text)).toEqual([
      'Picked up, position 1 of 3',
      'Moved to position 2 of 3',
      'Dropped at position 2 of 3',
    ]);
  });

  it('puts it back where it was picked up with Escape', async () => {
    const { onReorder, press } = await setup();
    await press('Milk', ' ');
    await press('Milk', 'ArrowDown');
    await press('Milk', 'ArrowDown');
    await press('Milk', 'Escape');
    expect(onReorder).toHaveBeenLastCalledWith(['Milk', 'Eggs', 'Bread']);
    expect(screen.queryByText('Milk up')).toBeNull();
  });

  it('doesn’t pick up a row that stays', async () => {
    const { press } = await setup();
    await press('Bread', ' ');
    expect(screen.queryByText('Bread up')).toBeNull();
  });
});
