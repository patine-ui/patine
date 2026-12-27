import { ROW_FEEL } from '@/core/animation/animation.constants';
import { Touchable } from '@/core/primitives/Touchable';
import { View } from '@/core/primitives/View';
import { ThemeScope, useTheme } from '@/core/theme/ThemeProvider';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/display/collapsible/Collapsible';
import { ToolRow } from './components/ToolRow';
import { TOOL_STATUS } from './toolcall.constants';
import { styles, themed } from './toolcall.styles';
import type { ToolCallProps } from './toolcall.types';

/**
 * One thing an assistant did with a tool: its name and arguments, how it stands, and one or two lines of what came back. Give it
 * `children` and a press on the row opens the whole answer.
 */
export const ToolCall = ({
  name,
  args,
  icon,
  status = TOOL_STATUS.running,
  result,
  meta,
  children,
  open,
  defaultOpen,
  onOpenChange,
  labels,
  theme: themeProp,
  style,
  styles: slots,
  ...rest
}: ToolCallProps) => {
  const theme = useTheme(themeProp);
  const sheet = themed(theme);
  const row = <ToolRow name={name} args={args} icon={icon} status={status} result={result} meta={meta} labels={labels} styles={slots} />;
  return (
    <ThemeScope theme={themeProp}>
      {children ? (
        <Collapsible open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange} style={[styles.box, sheet.box, style]} {...rest}>
          <CollapsibleTrigger asChild>
            <Touchable role="button" pressFeel={ROW_FEEL} style={styles.row}>
              {row}
            </Touchable>
          </CollapsibleTrigger>
          <CollapsibleContent style={[sheet.content, slots?.content]}>{children}</CollapsibleContent>
        </Collapsible>
      ) : (
        <View style={[styles.box, sheet.box, styles.row, style]} {...rest}>
          {row}
        </View>
      )}
    </ThemeScope>
  );
};
