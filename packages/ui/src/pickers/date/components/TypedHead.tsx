import { View } from '@/core/primitives/View';
import { FieldMessage } from '@/overlays/sheet/components/FieldMessage';
import { getMessageId } from '@/overlays/sheet/sheet.utils';
import { TYPED_ENTRY, TYPED_PLACE } from '@/pickers/date/date.constants';
import { themed } from '@/pickers/date/date.styles';
import type { TypedHeadProps } from '@/pickers/date/date.types';
import { formatDateValue } from '@/pickers/date/date.utils';
import { TypedDateField } from './TypedDateField';

/** The head of a panel a date is typed in: the line, unless the field itself has it (`alone`), and what is wrong with it. */
export const TypedHead = ({ alone, messageId, typed, theme, ...line }: TypedHeadProps) => {
  const { problem } = typed;
  if (!alone && !problem) return null;
  return (
    <View style={themed(theme).head}>
      {alone ? (
        <TypedDateField
          {...line}
          typed={typed}
          place={TYPED_PLACE.sheet}
          enter={TYPED_ENTRY.days}
          displayValue={formatDateValue(typed.draft ?? undefined, line.locale)}
          error={problem}
          describedBy={problem && getMessageId(messageId, problem)}
          theme={theme}
        />
      ) : null}
      <FieldMessage fieldId={messageId} error={problem} />
    </View>
  );
};
