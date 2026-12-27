import { mono } from '@/ai/chat/chat.styles';
import { TOOL_LOOK } from '@/ai/toolcall/toolcall.constants';
import { styles, themed } from '@/ai/toolcall/toolcall.styles';
import type { ToolCallProps, ToolStatus } from '@/ai/toolcall/toolcall.types';
import { isBack } from '@/ai/toolcall/toolcall.utils';
import { FeelView } from '@/core/animation/feel';
import { useArriveStyle } from '@/core/animation/hooks/useArriveStyle';
import { useSpringTo } from '@/core/animation/hooks/useSpringTo';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { VisuallyHidden } from '@/core/primitives/VisuallyHidden';
import { useLabels, useTheme } from '@/core/theme/ThemeProvider';
import { ToolMark } from './ToolMark';

type ToolRowProps = Pick<ToolCallProps, 'name' | 'args' | 'icon' | 'result' | 'meta' | 'labels' | 'styles'> & { status: ToolStatus };

/** The call and what came of it. */
export const ToolRow = ({ name, args, icon, status, result, meta, labels: labelsProp, styles: slots }: ToolRowProps) => {
  const theme = useTheme();
  const words = useLabels().toolCall;
  const font = mono(theme).text;
  const back = isBack(status);
  const arrived = useArriveStyle(useSpringTo(back ? 1 : 0, theme.motion.springs.snap), { y: TOOL_LOOK.arrive });
  return (
    <>
      <View style={styles.head}>
        {icon ? (
          <View aria-hidden style={[styles.tile, themed(theme).tile, slots?.icon]}>
            {icon}
          </View>
        ) : null}
        <Text numberOfLines={1} weight="medium" style={[font, styles.call, styles.name, slots?.name]}>
          {name}
          {args === undefined ? null : (
            <Text weight="regular" color="textSecondary" style={[font, styles.call, slots?.args]}>
              ({args})
            </Text>
          )}
        </Text>
        <VisuallyHidden>{labelsProp?.[status] ?? words[status]}</VisuallyHidden>
        <ToolMark status={status} />
      </View>
      {result || meta ? (
        <FeelView aria-hidden={!back} style={[styles.result, icon ? styles.indented : null, arrived]}>
          <Text
            numberOfLines={TOOL_LOOK.result.lines}
            color="textSecondary"
            style={[font, styles.resultText, styles.answer, slots?.result]}
          >
            {result}
          </Text>
          {meta ? (
            <Text color="textDisabled" style={[font, styles.resultText, slots?.meta]}>
              {meta}
            </Text>
          ) : null}
        </FeelView>
      ) : null}
    </>
  );
};
