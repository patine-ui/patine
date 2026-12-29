import { FeelImage, FeelView } from '@/core/animation/feel';
import { useLandFrom } from '@/core/animation/hooks/useLandFrom';
import { useVeil } from '@/core/animation/hooks/useVeil';
import { cs } from '@/core/core.styles';
import { Pressable, View } from '@/core/primitives/View';
import { useTheme } from '@/core/theme/ThemeProvider';
import { Avatar } from '@/display/avatar/Avatar';
import { getAvatarBox } from '@/display/avatar/avatar.utils';
import { Spinner } from '@/feedback/spinner/Spinner';
import { CropMark } from '@/inputs/photocrop/components/CropMarks';
import { below, squareOf, styles, themed } from '@/inputs/photofield/photofield.styles';
import type { CroppedPhoto, PhotoFieldProps, PhotoShape } from '@/inputs/photofield/photofield.types';
import { placeCrop } from '@/inputs/photofield/photofield.utils';

export interface PhotoFaceProps {
  /** The stored photo, when there is no local one to draw */
  src?: string;
  /** A photo chosen here: its source, drawn through its crop */
  photo?: CroppedPhoto;
  /** While it goes up, 0 to 1 of it has its color. Undefined once it is done */
  colored?: number;
  /** Draws the accent line where the color has reached */
  edge?: boolean;
  name: string;
  size: number;
  shape: PhotoShape;
  arrived: number;
  over?: boolean;
  /** A chosen picture is on its way */
  reading?: boolean;
  /** A press on the empty circle */
  onAdd?: () => void;
  /** Stands on the finished photo */
  actions?: React.ReactNode;
  style?: PhotoFieldProps['style'];
  testID?: string;
}

/** The avatar through all of it: empty, gray as it goes up, and in full color. */
export const PhotoFace = ({
  src,
  photo,
  colored,
  edge,
  name,
  size,
  shape,
  arrived,
  over,
  reading,
  onAdd,
  actions,
  style,
  testID,
}: PhotoFaceProps) => {
  const theme = useTheme();
  const paint = themed(theme);
  const landed = useLandFrom(1.06, arrived, theme.motion.springs.bounce);
  const veil = useVeil(colored ?? 1, size, theme.motion.springs.heavy);
  const empty = !photo && !src;
  const fallback = photo ? (
    <View style={[styles.layer, cs.ltr]}>
      <FeelImage source={{ uri: photo.source.uri }} accessibilityIgnoresInvertColors style={[styles.picture, placeCrop(photo, size)]} />
      {colored === undefined ? null : (
        <>
          <FeelView style={[styles.layer, styles.desaturate, paint.drain, veil]} />
          <FeelView style={[styles.layer, paint.dim, veil]} />
          {edge ? <FeelView style={[styles.edge, paint.edge, below(size), veil]} /> : null}
        </>
      )}
    </View>
  ) : reading ? (
    // Something, or the avatar writes the initials of the field's own name under the spinner.
    <View />
  ) : (
    <CropMark name="camera" large />
  );
  const avatar = (
    <Avatar
      name={name}
      size={size}
      shape={shape}
      src={photo ? undefined : src}
      fallback={empty || photo ? fallback : undefined}
      style={[empty && styles.dashed, empty && (over ? paint.over : paint.empty), style]}
      testID={testID}
    />
  );
  return (
    <FeelView style={[squareOf(size), landed]}>
      {empty && onAdd ? (
        <Pressable accessible={false} tabIndex={-1} onPress={onAdd}>
          {avatar}
        </Pressable>
      ) : (
        avatar
      )}
      {empty ? null : (
        <View style={[styles.layer, paint.hairline, getAvatarBox(size, shape === 'circle', theme.radius.md)]} pointerEvents="none" />
      )}
      {actions}
      {reading ? (
        <View style={[styles.layer, cs.center]} pointerEvents="none">
          <Spinner size="large" />
        </View>
      ) : null}
    </FeelView>
  );
};
