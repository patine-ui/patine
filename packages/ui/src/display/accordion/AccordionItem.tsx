import { useContext } from 'react';

import { View } from '@/core/primitives/View';
import { AccordionItemContext, LastItemContext, useAccordion } from './AccordionContext';
import { themed } from './accordion.styles';
import type { AccordionItemProps } from './accordion.types';
import { itemIds } from './accordion.utils';

/** One section: an AccordionTrigger, then its AccordionContent. A line separates it from the next. */
export const AccordionItem = ({ value, disabled = false, style, children, ...rest }: AccordionItemProps) => {
  const accordion = useAccordion();
  const last = useContext(LastItemContext);
  const ids = itemIds(accordion.baseId, value);
  const item = {
    value,
    open: accordion.open.includes(value),
    disabled: accordion.disabled || disabled,
    triggerId: ids.trigger,
    contentId: ids.content,
  };
  return (
    <AccordionItemContext.Provider value={item}>
      <View style={[!last && themed(accordion.theme).line, style]} {...rest}>
        {children}
      </View>
    </AccordionItemContext.Provider>
  );
};
