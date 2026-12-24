import { act, renderHook } from '@testing-library/react-native';

import { lightTheme } from '@/core/theme/theme.constants';
import { HALO_STRENGTH, LABEL_REST } from '@/overlays/sheet/sheet.constants';
import { useFieldFeel } from './useFieldFeel';

const setup = (props: { focused: boolean; editable: boolean }) =>
  renderHook((p: typeof props) => useFieldFeel(lightTheme, p.focused, p.editable), { initialProps: props });

describe('useFieldFeel', () => {
  it('brings the edge and label up under a mouse, and back down after it', async () => {
    const props = { focused: false, editable: true };
    const { result, rerender } = await setup(props);
    expect(result.current).toMatchObject({ hover: { opacity: 0 }, focus: { opacity: 0 }, label: { opacity: LABEL_REST } });
    await act(() => result.current.onHoverIn());
    await rerender(props);
    expect(result.current).toMatchObject({ hover: { opacity: 1 }, label: { opacity: 1 } });
    await act(() => result.current.onHoverOut());
    await rerender(props);
    expect(result.current).toMatchObject({ hover: { opacity: 0 }, label: { opacity: LABEL_REST } });
  });

  it('draws the focus edge and halo with the caret', async () => {
    const { result, rerender } = await setup({ focused: false, editable: true });
    await rerender({ focused: true, editable: true });
    await rerender({ focused: true, editable: true });
    expect(result.current).toMatchObject({ focus: { opacity: 1 }, halo: { opacity: HALO_STRENGTH }, label: { opacity: 1 } });
  });

  it('lights the edge under a press, before the picker it opens has come', async () => {
    const props = { focused: false, editable: true };
    const { result, rerender } = await setup(props);
    await act(() => result.current.onPressIn());
    await rerender(props);
    expect(result.current.focus).toEqual({ opacity: 1 });
    await act(() => result.current.onPressOut());
    await rerender(props);
    expect(result.current.focus).toEqual({ opacity: 0 });
  });

  it('stays still under a mouse when it can’t be typed in', async () => {
    const props = { focused: false, editable: false };
    const { result, rerender } = await setup(props);
    await act(() => result.current.onHoverIn());
    await rerender(props);
    expect(result.current.hover).toEqual({ opacity: 0 });
  });
});
