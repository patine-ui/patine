import { CheckMark } from '@/core/components/CheckMark';
import { CloseMark } from '@/core/components/CloseMark';
import { View } from '@/core/primitives/View';
import { useContentColor } from '@/core/theme/ContentColor';
import { useTheme } from '@/core/theme/ThemeProvider';
import { fillOf, strokeOf } from '@/core/utils/style.utils';
import { marks } from './PhotoMarks.styles';

export type PhotoMarkName = 'camera' | 'trash' | 'retry' | 'check' | 'close' | 'minus' | 'plus';

/** The field's own small drawings, in the color of what they sit on: no icon package needed. */
export const PhotoMark = ({ name, large = false }: { name: PhotoMarkName; large?: boolean }) => {
  const theme = useTheme();
  const color = useContentColor() ?? theme.colors.primaryText;
  if (name === 'close') return <CloseMark size="sm" color={color} />;
  if (name === 'check') return <CheckMark on color={color} />;
  const line = strokeOf(color);
  const solid = fillOf(color);
  return (
    <View aria-hidden pointerEvents="none" style={[marks.box, large && marks.large]}>
      {name === 'camera' ? (
        <>
          <View style={[marks.hump, solid]} />
          <View style={[marks.body, line]} />
          <View style={[marks.lens, line]} />
        </>
      ) : null}
      {name === 'trash' ? (
        <>
          <View style={[marks.knob, line]} />
          <View style={[marks.lid, solid]} />
          <View style={[marks.can, line]} />
        </>
      ) : null}
      {name === 'retry' ? (
        <>
          <View style={[marks.ring, line, marks.gap]} />
          <View style={[marks.head, line]} />
        </>
      ) : null}
      {name === 'minus' || name === 'plus' ? <View style={[marks.bar, solid]} /> : null}
      {name === 'plus' ? <View style={[marks.bar, marks.upright, solid]} /> : null}
    </View>
  );
};
