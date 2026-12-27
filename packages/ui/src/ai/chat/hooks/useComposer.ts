import type { TextInputKeyPressEvent } from 'react-native';

import { getSendableText } from '@/ai/chat/chat.utils';
import { useFeedback } from '@/core/feedback/FeedbackScope';
import { useControllableState } from '@/core/hooks/useControllableState';
import { isSubmitKey } from '@/inputs/textfield/textfield.utils';

/** The composer's text, and sending it: the send button, or Enter on a hardware keyboard (Shift+Enter for a new line). */
export const useComposer = ({
  value,
  defaultValue = '',
  onValueChange,
  onSend,
  onStop,
  blocked,
}: {
  value?: string;
  defaultValue?: string;
  onValueChange?: (text: string) => void;
  onSend: (text: string) => void;
  /** Escape calls it, e.g. to stop a reply */
  onStop?: () => void;
  blocked: boolean;
}) => {
  const { giveFeedback } = useFeedback();
  const [text, setText] = useControllableState(value, defaultValue, onValueChange);
  const sendable = getSendableText(text, blocked);
  const send = () => {
    if (sendable === null) return;
    giveFeedback('send');
    onSend(sendable);
    setText('');
  };
  const onKeyPress = (event: TextInputKeyPressEvent) => {
    if (event.nativeEvent.key === 'Escape' && onStop) {
      onStop();
      return;
    }
    if (!isSubmitKey(event)) return;
    // Keeps the web from adding the new line; fired test events have no preventDefault.
    event.preventDefault?.();
    send();
  };
  return {
    text,
    setText,
    canSend: sendable !== null,
    send,
    onKeyPress,
  };
};
