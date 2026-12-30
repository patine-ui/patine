import { useId } from 'react';

import { useRovingGroup } from '@/core/a11y/hooks/useRovingFocus';
import { useFeedback } from '@/core/feedback/FeedbackScope';
import { useControllableState } from '@/core/hooks/useControllableState';
import type { Theme } from '@/core/theme/theme.types';
import { ACCORDION_TYPE } from '@/display/accordion/accordion.constants';
import type { AccordionContextValue, AccordionProps } from '@/display/accordion/accordion.types';
import { fromOpenList, toggleOpen, toOpenList } from '@/display/accordion/accordion.utils';

/** The open items and arrow-key focus between them. */
export const useAccordionState = (props: AccordionProps, theme: Theme): AccordionContextValue => {
  const { giveFeedback } = useFeedback();
  const { type = ACCORDION_TYPE.single, disabled = false, forceMount = false } = props;
  const collapsible = props.type !== ACCORDION_TYPE.multiple && !!props.collapsible;
  // Both types share one handler shape here; `fromOpenList` hands each its own.
  const onValueChange = props.onValueChange as ((value: string | string[]) => void) | undefined;
  const [value, setValue] = useControllableState<string | string[] | undefined>(props.value, props.defaultValue);
  const open = toOpenList(value);
  const roving = useRovingGroup(undefined);
  const baseId = useId();

  return {
    open,
    toggle: (item) => {
      const next = toggleOpen(open, item, type, collapsible);
      if (!next) return;
      giveFeedback(open.includes(item) ? 'drop' : 'lift');
      const shaped = fromOpenList(type, next);
      setValue(shaped);
      onValueChange?.(shaped);
    },
    theme,
    disabled,
    forceMount,
    baseId,
    roving,
  };
};
