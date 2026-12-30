import { useRovingGroup } from '@/core/a11y/hooks/useRovingFocus';
import { useFeedback } from '@/core/feedback/FeedbackScope';
import { useControllableState } from '@/core/hooks/useControllableState';
import type { RadioGroupContextValue } from '@/inputs/radio/radio.types';

interface Params extends Pick<RadioGroupContextValue, 'theme' | 'disabled' | 'invalid' | 'variant' | 'horizontal'> {
  value: string | undefined;
  defaultValue: string | undefined;
  onValueChange: ((value: string) => void) | undefined;
}

/** The selected value, and arrow-key movement between them. */
export const useRadioGroupState = ({ value: valueProp, defaultValue, onValueChange, ...look }: Params): RadioGroupContextValue => {
  const { giveFeedback } = useFeedback();
  const [value, setValue, , reset] = useControllableState<string | undefined>(valueProp, defaultValue, (next) => {
    if (next !== undefined) onValueChange?.(next);
  });
  const select = (next: string) => {
    if (next !== value) giveFeedback('select');
    setValue(next);
  };
  return {
    value,
    select,
    reset,
    ...look,
    roving: useRovingGroup(value, select),
  };
};
