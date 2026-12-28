import { useEffect, useId, useRef } from 'react';

import { FeelView } from '@/core/animation/feel';
import { useArriveOn } from '@/core/animation/hooks/useArriveOn';
import { showFocusedField } from '@/core/animation/hooks/useFieldInView';
import { useFeedback } from '@/core/feedback/FeedbackScope';
import { Text } from '@/core/primitives/Text';
import { useTheme } from '@/core/theme/ThemeProvider';
import { MESSAGE_ARRIVE } from '@/overlays/sheet/sheet.constants';
import { styles } from '@/overlays/sheet/sheet.styles';
import type { FieldMessageProps } from '@/overlays/sheet/sheet.types';
import { getFieldMessage, getMessageId } from '@/overlays/sheet/sheet.utils';

/**
 * The line under a field: the error message, or the helper text. Announced as it changes, and a new one settles into place from
 * under the field. An error's `id` ends in `-error`, so a form can find its first one and scroll there.
 */
export const FieldMessage = ({ fieldId, error, helperText, centered = false, style }: FieldMessageProps) => {
  const { giveFeedback } = useFeedback();
  const id = useId();
  const message = getFieldMessage(error, helperText);
  const arrive = useArriveOn(message, useTheme().motion.springs.snap, MESSAGE_ARRIVE);
  const wrong = useRef(!!error);
  useEffect(() => {
    const fresh = !!error && !wrong.current;
    if (fresh) giveFeedback('error', { volume: 0.7 });
    wrong.current = !!error;
    if (!fresh) return;
    // With the keyboard up already, nothing else would bring the new line out from under a footer.
    const frame = requestAnimationFrame(showFocusedField);
    return () => cancelAnimationFrame(frame);
  }, [error, giveFeedback]);
  if (!message) return null;
  return (
    <FeelView style={[styles.messageBox, arrive]}>
      <Text
        id={getMessageId(fieldId ?? id, error)}
        size="sm"
        color={error ? 'danger' : 'textSecondary'}
        aria-live="polite"
        style={[styles.fieldMessage, centered && styles.centeredMessage, style]}
      >
        {message}
      </Text>
    </FeelView>
  );
};
