import { useState } from 'react';

import { fireEvent, render, screen } from '@testing-library/react-native';

import { RadioGroup } from './RadioGroup';
import { RadioGroupItem } from './RadioGroupItem';

const keyDown = (key: string) => ({
  nativeEvent: { key },
  preventDefault: jest.fn(),
  stopPropagation: jest.fn(),
});

const Plans = (props: Partial<React.ComponentProps<typeof RadioGroup>>) => (
  <RadioGroup aria-label="Plan" {...props}>
    <RadioGroupItem value="free" label="Free" />
    <RadioGroupItem value="pro" label="Pro" />
    <RadioGroupItem value="team" label="Team" disabled />
  </RadioGroup>
);

const mounted = jest.fn();
const Counted = () => {
  useState(mounted);
  return null;
};

describe('RadioGroup', () => {
  it('keeps its options mounted when an error comes and goes', async () => {
    mounted.mockClear();
    const group = (error?: string) => (
      <RadioGroup aria-label="Plan" error={error}>
        <Counted />
      </RadioGroup>
    );
    await render(group());
    await screen.rerender(group('Pick a plan'));
    await screen.rerender(group());
    expect(mounted).toHaveBeenCalledTimes(1);
  });

  it('selects the pressed item and reports its value', async () => {
    const onValueChange = jest.fn();
    await render(<Plans defaultValue="free" onValueChange={onValueChange} />);
    expect(screen.getByLabelText('Plan').props.role).toBe('radiogroup');
    expect(screen.getByRole('radio', { name: 'Free' })).toBeChecked();
    await fireEvent.press(screen.getByRole('radio', { name: 'Pro' }));
    expect(onValueChange).toHaveBeenCalledWith('pro');
    expect(screen.getByRole('radio', { name: 'Pro' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Free' })).not.toBeChecked();
  });

  it('moves with the arrow keys, skipping disabled items and wrapping', async () => {
    const onValueChange = jest.fn();
    await render(<Plans defaultValue="pro" onValueChange={onValueChange} />);
    await fireEvent(screen.getByRole('radio', { name: 'Pro' }), 'keyDown', keyDown('ArrowDown'));
    expect(onValueChange).toHaveBeenLastCalledWith('free');
    await fireEvent(screen.getByRole('radio', { name: 'Free' }), 'keyDown', keyDown('ArrowUp'));
    expect(onValueChange).toHaveBeenLastCalledWith('pro');
  });

  it('names itself by its label and shows its error in place of the helper text', async () => {
    const options = [{ value: 'free', label: 'Free' }];
    const { rerender } = await render(<RadioGroup options={options} label="Plan" helperText="Change it any time" />);
    expect(screen.getByLabelText('Plan').props.role).toBe('radiogroup');
    expect(screen.getByText('Change it any time')).toBeTruthy();
    await rerender(<RadioGroup options={options} label="Plan" helperText="Change it any time" error="Pick a plan" variant="card" />);
    expect(screen.getByText('Pick a plan')).toBeTruthy();
    expect(screen.queryByText('Change it any time')).toBeNull();
  });

  it('does not select a disabled item', async () => {
    const onValueChange = jest.fn();
    await render(<Plans onValueChange={onValueChange} />);
    await fireEvent.press(screen.getByRole('radio', { name: 'Team' }));
    expect(onValueChange).not.toHaveBeenCalled();
  });
});

describe('RadioGroup shorthand', () => {
  it('draws a radio for each option', async () => {
    const onValueChange = jest.fn();
    await render(
      <RadioGroup
        defaultValue="free"
        onValueChange={onValueChange}
        options={[
          { value: 'free', label: 'Free' },
          { value: 'pro', label: 'Pro', description: '$8 a month' },
          { value: 'team', label: 'Team', disabled: true },
        ]}
      />
    );
    expect(screen.getByRole('radio', { name: 'Free' })).toBeChecked();
    await fireEvent.press(screen.getByRole('radio', { name: 'Pro' }));
    expect(onValueChange).toHaveBeenCalledWith('pro');
    expect(screen.getByRole('radio', { name: 'Team' })).toBeDisabled();
  });
});
