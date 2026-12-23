import { Text } from 'react-native';

import { fireEvent, render, screen } from '@testing-library/react-native';

import { ToolCall } from './ToolCall';
import { TOOL_LOOK } from './toolcall.constants';

describe('ToolCall', () => {
  it('names the call, its arguments and how it stands', async () => {
    const { rerender } = await render(<ToolCall name="search_docs" args={'"qr code"'} />);
    expect(screen.getByText('search_docs("qr code")')).toBeTruthy();
    expect(screen.getByText('running')).toBeTruthy();
    await rerender(<ToolCall name="search_docs" status="error" labels={{ error: 'échec' }} />);
    expect(screen.getByText('search_docs')).toBeTruthy();
    expect(screen.getByText('échec')).toBeTruthy();
  });

  it('writes the arguments in the size of the name', async () => {
    await render(<ToolCall name="search_docs" args="1" />);
    expect(screen.getByText('(1)')).toHaveStyle({ fontSize: TOOL_LOOK.name.fontSize });
  });

  it('keeps a result from everyone until the call is back', async () => {
    const { rerender } = await render(<ToolCall name="check" result="No problems" meta="1 line" />);
    expect(screen.queryByText('No problems')).toBeNull();
    await rerender(<ToolCall name="check" result="No problems" meta="1 line" status="done" />);
    expect(screen.getByText('No problems')).toBeTruthy();
    expect(screen.getByText('1 line')).toBeTruthy();
  });

  it('is not pressable with nothing to open', async () => {
    await render(<ToolCall name="check" status="done" />);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('opens on what came back', async () => {
    const onOpenChange = jest.fn();
    await render(
      <ToolCall name="check" status="done" onOpenChange={onOpenChange}>
        <Text>src/Trip.tsx</Text>
      </ToolCall>
    );
    expect(screen.queryByText('src/Trip.tsx')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: /check/ }));
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.getByText('src/Trip.tsx')).toBeTruthy();
  });
});
