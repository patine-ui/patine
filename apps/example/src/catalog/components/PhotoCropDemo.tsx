import { useState } from 'react';
import { Image, type LayoutChangeEvent, Platform } from 'react-native';

import {
  Box,
  Button,
  type CropPreviewInfo,
  type CropShape,
  PhotoCrop,
  type PhotoCropProps,
  type PhotoCut,
  Stack,
  Text,
  useTheme,
} from 'patine-ui';

import { Icon } from '@patine-ui/icons';
import { demoStyles as styles } from './PhotoCropDemo.styles';

type DemoProps = Pick<PhotoCropProps, 'straighten' | 'theme'> & { shapes?: 'all' | 'circle' | 'wide'; warn?: boolean };
/** A cut of the kite when it names no source. */
type Saved = Pick<PhotoCut, 'crop' | 'turn'> & Partial<Pick<PhotoCut, 'source'>>;
/** The little of a browser's page the file dialog needs: the app is typed without the DOM. */
interface FilePage {
  document: {
    createElement: (tag: 'input') => { type: string; accept: string; files: Blob[] | null; onchange: () => void; click: () => void };
  };
}
type Cuts = Partial<Record<CropShape, PhotoCut>>;

/** A phone's bundler hands over a number, a web one the address, alone or in a box. */
const kite = require('../../../assets/kite.jpg') as number | string | { uri?: string; default?: string; src?: string };
const uriOf = (asset: typeof kite) =>
  typeof asset === 'number'
    ? (Image.resolveAssetSource(asset)?.uri ?? '')
    : typeof asset === 'string'
      ? asset
      : (asset.uri ?? asset.default ?? asset.src ?? '');
const uri = uriOf(kite);
const picture = { uri, width: 1296, height: 979 };
/** The browser's file dialog; a phone has none built in, so there "Another" hands over the app's own icon, as an app's picker would. */
const choose = (take: (uri: string) => void) => {
  if (Platform.OS !== 'web') return take(uriOf(require('../../../assets/icon.png') as typeof kite));
  const input = (globalThis as unknown as FilePage).document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  input.onchange = () => {
    const file = input.files?.[0];
    if (file) take(URL.createObjectURL(file));
  };
  input.click();
};
/** On the kite, which flies above the middle. */
const FOCUS = { x: 0.48, y: 0.38 };

/** What a cover, a post and a logo would need, so the warning can be seen. */
const NEED = { wide: { width: 1200, height: 400 }, square: { width: 600, height: 600 }, circle: { width: 256, height: 256 } };

/** What the page shows before anyone has cut: the middle of the kite. */
const PLAIN = {
  circle: { crop: { x: 300, y: 80, width: 640, height: 640 }, turn: 0 },
  square: { crop: { x: 320, y: 80, width: 600, height: 600 }, turn: 0 },
  wide: { crop: { x: 70, y: 130, width: 1140, height: 380 }, turn: 0 },
};

/** A saved cut, drawn `width` wide from the picture by its rectangle and turn: what an app without a cut file does. */
const Piece = ({ cut, width, radius }: { cut: Saved; width: number; radius: number }) => {
  const { crop, turn, source = picture } = cut;
  const scale = width / crop.width;
  return (
    <Box style={[styles.piece, { width, height: crop.height * scale, borderRadius: radius }]}>
      <Box style={[styles.point, { transform: [{ rotate: `${turn}deg` }] }]}>
        <Image
          source={{ uri: source.uri }}
          style={[
            styles.laid,
            {
              width: source.width * scale,
              height: source.height * scale,
              left: -(crop.x + crop.width / 2) * scale,
              top: -(crop.y + crop.height / 2) * scale,
            },
          ]}
        />
      </Box>
    </Box>
  );
};

const Words = ({ title, line }: { title: string; line: string }) => (
  <Box style={styles.words}>
    <Text weight="semibold">{title}</Text>
    <Text size="sm" color="textSecondary">
      {line}
    </Text>
  </Box>
);

/** Each shape in the place it goes to, while it is cut. */
const Place = ({ shape, cut, logo }: CropPreviewInfo & { logo: Saved }) => {
  const { colors, radius } = useTheme();
  if (shape === 'circle')
    return (
      <Box style={styles.places}>
        {cut(72)}
        <Words title="Kite" line="Company" />
        {cut(40)}
        {cut(24)}
      </Box>
    );
  if (shape === 'square')
    return (
      <Box style={styles.places}>
        {cut(96)}
        <Words title="Kites on the beach" line="Saturday, 4:00 PM" />
      </Box>
    );
  return (
    <Box style={[styles.header, { backgroundColor: colors.background, borderRadius: radius.md }]}>
      {cut(300, 0)}
      <Box style={[styles.logo, { borderColor: colors.background }]}>
        <Piece cut={logo} width={48} radius={24} />
      </Box>
      <Box style={styles.under}>
        <Text weight="semibold">Kite</Text>
      </Box>
    </Box>
  );
};

/** Where the cuts end up: the company's page. */
const Page = ({ cuts, onAgain }: { cuts: Cuts; onAgain: () => void }) => {
  const { colors, radius } = useTheme();
  const [width, setWidth] = useState(0);
  const roomy = width >= 600;
  return (
    <Box
      style={[styles.page, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.lg }]}
      onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
    >
      {width ? <Piece cut={cuts.wide ?? PLAIN.wide} width={width - 2} radius={0} /> : null}
      <Box style={roomy ? styles.homeWide : styles.homeNarrow}>
        <Box style={[styles.bigLogo, { borderColor: colors.surface }]}>
          <Piece cut={cuts.circle ?? PLAIN.circle} width={roomy ? 128 : 96} radius={64} />
        </Box>
        <Box style={roomy ? styles.words : null}>
          <Text size="xl" weight="bold">
            Kite
          </Text>
          <Text color="textSecondary">Company, 128 people</Text>
        </Box>
        {cuts.square ? <Piece cut={cuts.square} width={72} radius={radius.md} /> : null}
        <Button variant="secondary" startIcon={<Icon name="crop" size="sm" />} onPress={onAgain}>
          Crop again
        </Button>
      </Box>
    </Box>
  );
};

/** The PhotoCrop playground: a real picture to cut, each shape seen in its place, and the page it ends on. */
export const PhotoCropDemo = ({ shapes = 'all', warn = true, ...props }: DemoProps) => {
  const [cuts, setCuts] = useState<Cuts>({});
  const [open, setOpen] = useState(true);
  const [other, setOther] = useState<string>();
  if (!open) return <Page cuts={cuts} onAgain={() => setOpen(true)} />;
  return (
    <Stack gap="md" align="stretch">
      <PhotoCrop
        {...props}
        source={other ? { uri: other } : picture}
        focus={other ? undefined : FOCUS}
        onAnother={() => choose(setOther)}
        shapes={shapes === 'all' ? undefined : [shapes]}
        minSize={warn ? NEED : undefined}
        renderPreview={(info) => (info.wide ? <Place {...info} logo={cuts.circle ?? PLAIN.circle} /> : null)}
        onCancel={() => setOpen(false)}
        onUse={(cut) => {
          setCuts((before) => {
            const next = {
              ...before,
              [cut.shape]: cut,
            };
            return next;
          });
          setOpen(false);
        }}
      />
    </Stack>
  );
};
