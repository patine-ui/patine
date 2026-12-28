import { Image, Platform } from 'react-native';

import { PhotoField, type PhotoFieldProps, type PhotoUploadControls } from 'patine-ui';

type DemoProps = Pick<PhotoFieldProps, 'shape' | 'size' | 'disabled' | 'theme'> & { upload?: 'works' | 'stops' | 'none' };

const STEP_MS = 120;
const STEPS = 25;

/** An upload that isn't one: the percent climbs, and it can be cancelled or made to stop half way. */
const pretend = (stops: boolean, { onProgress, signal }: PhotoUploadControls) =>
  new Promise<undefined>((resolve, reject) => {
    let done = 0;
    const timer = setInterval(() => {
      done += 1;
      onProgress(done / STEPS);
      if (stops && done > STEPS / 2) {
        clearInterval(timer);
        reject(new Error('stopped'));
      } else if (done === STEPS) {
        clearInterval(timer);
        resolve(undefined);
      }
    }, STEP_MS);
    signal.addEventListener('abort', () => clearInterval(timer));
  });

/** A phone has no picker built in: an app passes its image library. Here it hands over the app's own icon. */
const pickSample =
  Platform.OS === 'web' ? undefined : async () => ({ uri: Image.resolveAssetSource(require('../../../assets/icon.png'))?.uri ?? '' });

/** The PhotoField playground: a real choose, crop and remove, with a pretended upload. */
export const PhotoFieldDemo = ({ upload = 'works', ...props }: DemoProps) => (
  <PhotoField
    {...props}
    name="Sofia Rossi"
    onPick={pickSample}
    onUpload={upload === 'none' ? undefined : (_, controls) => pretend(upload === 'stops', controls)}
  />
);
