import { FeelView } from '@/core/animation/feel';
import { useUnfold } from '@/core/animation/hooks/useUnfold';
import { View } from '@/core/primitives/View';
import { useAccordion, useAccordionItem } from './AccordionContext';
import { styles, themed } from './accordion.styles';
import type { AccordionContentProps } from './accordion.types';

/** What an item shows while open. It opens and shuts on a spring that a second press turns around, and it unmounts once closed, unless the Accordion's `forceMount` keeps it, hidden. */
export const AccordionContent = ({ style, children, ...rest }: AccordionContentProps) => {
  const { theme, forceMount } = useAccordion();
  const item = useAccordionItem();
  const collapse = useUnfold(item.open, theme.motion.springs.heavy);
  if (!collapse.mounted && !forceMount) return null;
  return (
    <FeelView
      role="region"
      id={item.contentId}
      aria-labelledby={item.triggerId}
      aria-hidden={!item.open}
      style={[!collapse.mounted && styles.shut, collapse.style]}
    >
      <View onLayout={collapse.onContentLayout} style={[themed(theme).content, style]} {...rest}>
        {children}
      </View>
    </FeelView>
  );
};
