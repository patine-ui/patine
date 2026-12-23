import { useEffect, useRef, useState } from 'react';

import { giveFeedback } from '@/core/feedback/feedback';
import { useLabels } from '@/core/theme/ThemeProvider';
import { Button } from './Button';
import { CopyMark } from './components/CopyMark';
import { COPY_TIMEOUT } from './link.constants';
import type { CopyButtonProps } from './link.types';
import { copyToWebClipboard } from './link.utils';

/**
 * Copies a value, then shows a check for a moment: an API key, a code, a link. Uses the browser clipboard on the web;
 * on iOS and Android, pass `onCopy` from your clipboard library. Screen readers hear "Copied".
 */
export const CopyButton = ({
  value,
  onCopy,
  label,
  copiedLabel: copiedLabelProp,
  timeout = COPY_TIMEOUT,
  variant = 'ghost',
  size,
  'aria-label': accessibilityLabel,
  ...rest
}: CopyButtonProps) => {
  const words = useLabels();
  const copiedLabel = copiedLabelProp ?? words.copied;
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    []
  );
  const copy = async () => {
    await (onCopy ? onCopy(value) : copyToWebClipboard(value));
    setCopied(true);
    giveFeedback('select');
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), timeout);
  };
  const name = copied ? copiedLabel : (accessibilityLabel ?? label ?? words.copy);
  const mark = <CopyMark copied={copied} />;
  return (
    <Button
      variant={variant}
      size={size ?? (label ? 'sm' : 'icon')}
      startIcon={label ? mark : undefined}
      aria-label={name}
      aria-live="polite"
      onPress={copy}
      // It answers once the value is copied.
      feedback={false}
      {...rest}
    >
      {label ? (copied ? copiedLabel : label) : mark}
    </Button>
  );
};
