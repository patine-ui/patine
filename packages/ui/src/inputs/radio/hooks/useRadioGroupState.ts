import { useRovingGroup } from '@/core/a11y/hooks/useRovingFocus';
import { useControllableState } from '@/core/hooks/useControllableState';
import type { RadioGroupContextValue } from '@/inputs/radio/radio.types';

interface Params extends Pick<RadioGroupContextValue, 'theme' | 'disabled' | 'invalid' | 'variant' | 'horizontal'> {
  value: string | undefined;
  defaultValue: string | undefined;
  onValueChange: ((value: string) => void) | undefined;
}

/** The selected value, and arrow-key movement between them. */
export const useRadioGroupState = ({ value: valueProp, defaultValue, onValueChange, ...look }: Params): RadioGroupContextValue => {
  const [value, setValue] = useControllableState<string | undefined>(valueProp, defaultValue, (next) => {
    if (next !== undefined) onValueChange?.(next);
  });
  return {
    value,
    select: setValue,
    ...look,
    roving: useRovingGroup(value, setValue),
  };
};
