import { useRovingGroup } from '@/core/a11y/hooks/useRovingFocus';
import { giveFeedback } from '@/core/feedback/feedback';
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
  const select = (next: string) => {
    if (next !== value) giveFeedback('select');
    setValue(next);
  };
  return {
    value,
    select,
    ...look,
    roving: useRovingGroup(value, select),
  };
};
