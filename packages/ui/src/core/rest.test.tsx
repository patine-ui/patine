import type { ReactElement } from 'react';
import { Animated } from 'react-native';

import { render } from '@testing-library/react-native';
import * as Reanimated from 'react-native-reanimated';

import { Button } from '@/actions/button';
import { Avatar } from '@/display/avatar';
import { Badge } from '@/display/badge';
import { Card } from '@/display/card';
import { ListItem } from '@/display/list';
import { Text } from '@/foundations/text';
import { Checkbox } from '@/inputs/checkbox';
import { SelectList } from '@/inputs/select';

const option = (value: number) => ({
  label: `Option ${value}`,
  value,
});
const OPTIONS = Array.from({ length: 1000 }, (_, value) => option(value));

/** What a component in a long list may cost before anyone touches it: `values` shared values at mount, and no more after. */
const ROWS: [string, number, () => ReactElement][] = [
  ['Text', 0, () => <Text>Row</Text>],
  ['Badge', 0, () => <Badge>New</Badge>],
  ['Avatar', 0, () => <Avatar name="Ana Ribeiro" />],
  ['Card', 0, () => <Card title="Plan" description="Billed yearly" />],
  ['Button', 4, () => <Button onPress={() => undefined}>Save</Button>],
  ['ListItem', 4, () => <ListItem title="Wi-Fi" onPress={() => undefined} />],
  ['Checkbox', 5, () => <Checkbox label="Done" defaultChecked />],
];

describe('at rest', () => {
  afterEach(() => jest.restoreAllMocks());

  it.each(ROWS)('%s animates nothing, and makes its %i values once', async (_name, count, make) => {
    const made = jest.spyOn(Reanimated, 'useSharedValue');
    const moves = [
      jest.spyOn(Animated, 'timing'),
      jest.spyOn(Animated, 'spring'),
      jest.spyOn(Reanimated, 'withTiming'),
      jest.spyOn(Reanimated, 'withSpring'),
    ];
    // The hook runs on every render, and gives back the value it made on the first.
    const values = () => new Set(made.mock.results.map(({ value }) => value)).size;
    const { rerender } = await render(make());
    expect(values()).toBe(count);
    await rerender(make());
    await rerender(make());
    expect(values()).toBe(count);
    for (const move of moves) expect(move).not.toHaveBeenCalled();
  });

  it('draws again only the rows a pick changes in a SelectList of 1,000', async () => {
    const drawn = jest.fn();
    const renderOption = ({ option: { label } }: { option: { label: string } }) => {
      drawn(label);
      return <Text>{label}</Text>;
    };
    const list = (value: number) => (
      <SelectList options={OPTIONS} value={value} onValueChange={() => undefined} renderOption={renderOption} listHeight={400} />
    );
    const { rerender } = await render(list(1));
    drawn.mockClear();
    await rerender(list(2));
    expect(drawn.mock.calls.flat().sort()).toEqual(['Option 1', 'Option 2']);
  });
});
