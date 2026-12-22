import { ROVING_AXIS } from '@/core/a11y/a11y.constants';
import { useRovingItem } from '@/core/a11y/hooks/useRovingFocus';
import { useAccordion, useAccordionItem } from '@/display/accordion/AccordionContext';
import type { AccordionTriggerState } from '@/display/accordion/accordion.types';

/** A trigger's item, its place in the keyboard order, and the keys that move focus between triggers. */
export const useAccordionTrigger = (): AccordionTriggerState => {
  const accordion = useAccordion();
  const item = useAccordionItem();
  const { ref, itemProps } = useRovingItem(accordion.roving, item.value, item.disabled, ROVING_AXIS.vertical);

  return {
    accordion,
    item,
    ref,
    itemProps,
  };
};
