import { useState } from 'react';

import { Button, ImageViewer, type ImageViewerProps } from 'patine-ui';

const PHOTOS = [
  { src: 'https://patine.dev/photos/green-road.webp', alt: 'A road through green hills' },
  { src: 'https://patine.dev/photos/river.webp', alt: 'A river between mountains' },
  { src: 'https://patine.dev/photos/waterfall.webp', alt: 'A waterfall' },
];

type DemoProps = Pick<ImageViewerProps, 'swipeToClose' | 'theme'>;

/** The ImageViewer playground: a button that opens three photos. */
export const ImageViewerDemo = (props: DemoProps) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onPress={() => setOpen(true)}>Open photos</Button>
      <ImageViewer {...props} images={PHOTOS} open={open} onOpenChange={setOpen} />
    </>
  );
};
