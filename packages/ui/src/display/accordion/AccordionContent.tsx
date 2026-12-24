import { FeelView } from '@/core/animation/feel';
import { useUnfold } from '@/core/animation/hooks/useUnfold';
import { View } from '@/core/primitives/View';
import { useAccordion, useAccordionItem } from './AccordionContext';
import { themed } from './accordion.styles';
import type { AccordionContentProps } from './accordion.types';

/** What an item shows while open. It opens and shuts on a spring that a second press turns around, and it unmounts once closed. */
export const AccordionContent = ({ style, children, ...rest }: AccordionContentProps) => {
  const { theme } = useAccordion();
  const item = useAccordionItem();
  const collapse = useUnfold(item.open, theme.motion.springs.heavy);
  if (!collapse.mounted) return null;
  return (
    <FeelView role="region" id={item.contentId} aria-labelledby={item.triggerId} aria-hidden={!item.open} style={collapse.style}>
      <View onLayout={collapse.onContentLayout} style={[themed(theme).content, style]} {...rest}>
        {children}
      </View>
    </FeelView>
  );
};
