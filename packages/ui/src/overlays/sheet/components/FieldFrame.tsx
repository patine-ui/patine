import type { FieldFrameProps } from '@/overlays/sheet/sheet.types';
import { FieldLabel } from './FieldLabel';
import { FieldMessage } from './FieldMessage';

/** What every field shares around its box: the label above, and the helper text or error message under it. */
export const FieldFrame = ({ label, inputId, error, helperText, required, centered, theme, slots, children }: FieldFrameProps) => (
  <>
    {label ? <FieldLabel label={label} htmlFor={inputId} invalid={!!error} required={required} theme={theme} style={slots?.label} /> : null}
    {children}
    <FieldMessage fieldId={inputId} error={error} helperText={helperText} centered={centered} style={slots?.helperText} />
  </>
);
