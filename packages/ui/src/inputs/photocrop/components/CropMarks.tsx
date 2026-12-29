import { CheckMark } from '@/core/components/CheckMark';
import { CloseMark } from '@/core/components/CloseMark';
import { View } from '@/core/primitives/View';
import { useContentColor } from '@/core/theme/ContentColor';
import { useTheme } from '@/core/theme/ThemeProvider';
import { fillOf, strokeOf } from '@/core/utils/style.utils';
import { camera, marks } from './CropMarks.styles';

export type CropMarkName =
  'camera' | 'trash' | 'retry' | 'check' | 'close' | 'minus' | 'plus' | 'circle' | 'square' | 'wide' | 'alert' | 'image';

/** The cropper's and the photo field's own small drawings, in the color of what they sit on: no icon package needed. */
export const CropMark = ({ name, large = false }: { name: CropMarkName; large?: boolean }) => {
  const theme = useTheme();
  const color = useContentColor() ?? theme.colors.primaryText;
  if (name === 'close') return <CloseMark size="sm" color={color} />;
  if (name === 'check') return <CheckMark on color={color} />;
  const line = strokeOf(color);
  const solid = fillOf(color);
  const shot = large ? camera.large : camera.small;
  return (
    <View aria-hidden pointerEvents="none" style={name === 'camera' ? shot.box : marks.box}>
      {name === 'camera' ? (
        <>
          <View style={[shot.hump, solid]} />
          <View style={[shot.body, line]} />
          <View style={[shot.lens, line]} />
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
      {name === 'circle' ? <View style={[marks.ring, line]} /> : null}
      {name === 'square' ? <View style={[marks.square, line]} /> : null}
      {name === 'wide' ? <View style={[marks.wide, line]} /> : null}
      {name === 'image' ? (
        <>
          <View style={[marks.square, line]} />
          <View style={[marks.sun, solid]} />
          <View style={[marks.hill, solid]} />
        </>
      ) : null}
      {name === 'alert' ? (
        <>
          <View style={[marks.ring, line]} />
          <View style={[marks.stem, solid]} />
          <View style={[marks.dot, solid]} />
        </>
      ) : null}
      {name === 'plus' ? <View style={[marks.bar, marks.upright, solid]} /> : null}
    </View>
  );
};
