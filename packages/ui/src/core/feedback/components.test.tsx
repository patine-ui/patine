import { fireEvent, render, screen } from '@testing-library/react-native';

import { Button } from '@/actions/button/Button';
import { ToggleButton } from '@/actions/button/ToggleButton';
import { Accordion } from '@/display/accordion/Accordion';
import { Checkbox } from '@/inputs/checkbox/Checkbox';
import { Stepper } from '@/inputs/field/Stepper';
import { InputOTP } from '@/inputs/otp/InputOTP';
import { RadioGroup } from '@/inputs/radio/RadioGroup';
import { SegmentedControl } from '@/inputs/segmented/SegmentedControl';
import { Slider } from '@/inputs/slider/Slider';
import { Switch } from '@/inputs/switch/Switch';
import { TextField } from '@/inputs/textfield/TextField';
import { Tabs } from '@/navigation/tabs/Tabs';
import { setFeedback } from './feedback';

const heard: string[] = [];
let now = 5_000_000;

const OPTIONS = [
  { value: 'a', label: 'A' },
  { value: 'b', label: 'B' },
];
const PANELS = OPTIONS.map((option) => ({
  ...option,
  content: null,
}));
const key = (name: string) => ({
  nativeEvent: { key: name },
  preventDefault: jest.fn(),
  stopPropagation: jest.fn(),
});

const FromCode = ({ on }: { on: boolean }) => (
  <>
    <Switch checked={on} label="Wi-Fi" />
    <Slider value={on ? 80 : 20} />
    <RadioGroup options={OPTIONS} value={on ? 'a' : 'b'} />
    <Tabs items={PANELS} value={on ? 'a' : 'b'} />
  </>
);

beforeEach(() => {
  heard.length = 0;
  // A second apart, so nothing is dropped as too soon.
  jest.spyOn(Date, 'now').mockImplementation(() => {
    now += 1000;
    return now;
  });
  setFeedback({ playSound: (name) => heard.push(name) });
});
afterEach(() => {
  setFeedback({ playSound: undefined });
  jest.restoreAllMocks();
});

const press = (role: 'button' | 'switch' | 'checkbox' | 'radio' | 'tab', name: string) => fireEvent.press(screen.getByRole(role, { name }));

describe('what each component answers a hand with', () => {
  it('a button: a press, and how its work ended', async () => {
    await render(<Button onPress={() => {}}>Save</Button>);
    await press('button', 'Save');
    await screen.rerender(
      <Button status="error" onPress={() => {}}>
        Save
      </Button>
    );
    expect(heard).toEqual(['tap', 'error']);
  });

  it('a switch, a checkbox and a toggle: on, then off', async () => {
    await render(
      <>
        <Switch label="Wi-Fi" />
        <Checkbox label="Terms" />
        <ToggleButton>Bold</ToggleButton>
      </>
    );
    for (const [role, name] of [
      ['switch', 'Wi-Fi'],
      ['checkbox', 'Terms'],
      ['button', 'Bold'],
    ] as const) {
      heard.length = 0;
      await press(role, name);
      await press(role, name);
      expect(heard).toEqual(['on', 'off']);
    }
  });

  it('a radio and a segment: a pick, and only a press on the one already picked', async () => {
    await render(
      <>
        <RadioGroup options={OPTIONS} defaultValue="a" />
        <SegmentedControl items={[{ value: 'w', label: 'Week' }]} />
      </>
    );
    await press('radio', 'B');
    await press('radio', 'B');
    await press('radio', 'Week');
    expect(heard).toEqual(['select', 'dull', 'select']);
  });

  it('a slider and a stepper: a tick a step, higher on the way up', async () => {
    await render(
      <>
        <Slider defaultValue={50} testID="slider" />
        <Stepper defaultValue={1} />
      </>
    );
    await fireEvent(screen.getByTestId('slider-thumb-0'), 'keyDown', key('ArrowRight'));
    await press('button', 'Increase');
    expect(heard).toEqual(['tick', 'tick']);
  });

  it('a one-time code: a press a character, a click for the last, and a soft one for taking back', async () => {
    await render(<InputOTP length={2} aria-label="Code" />);
    for (const code of ['1', '12', '1']) await fireEvent.changeText(screen.getByLabelText('Code'), code);
    expect(heard).toEqual(['tap', 'snap', 'delete']);
  });

  it('tabs and a section: a press, and opening and closing', async () => {
    await render(
      <>
        <Tabs items={PANELS} />
        <Accordion type="single" collapsible items={[{ value: 'q', title: 'Question', content: null }]} />
      </>
    );
    await press('tab', 'B');
    await press('button', 'Question');
    await press('button', 'Question');
    expect(heard).toEqual(['tap', 'lift', 'drop']);
  });

  it('a field that turns wrong: once, not again while it stays so', async () => {
    await render(<TextField label="Email" />);
    await screen.rerender(<TextField label="Email" error="Not an address" />);
    await screen.rerender(<TextField label="Email" error="Not an address" />);
    expect(heard).toEqual(['error']);
  });

  it('nothing for a value that changes from code', async () => {
    await render(<FromCode on={false} />);
    await screen.rerender(<FromCode on />);
    expect(heard).toEqual([]);
  });
});
