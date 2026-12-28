import { placeCrop, toPercent, turnedAway } from './photofield.utils';

describe('photofield utils', () => {
  it('reads an upload fraction as a percent, or as unknown', () => {
    expect([toPercent(0.784), toPercent(2), toPercent(undefined), toPercent(Number.NaN)]).toEqual([78, 100, undefined, undefined]);
  });

  it('places the source so the crop fills the box', () => {
    const photo = { source: { uri: 'a', width: 2000, height: 1000 }, crop: { x: 500, y: 250, width: 500, height: 500 } };
    expect(placeCrop(photo, 100)).toEqual({ width: 400, height: 200, left: -100, top: -50 });
  });

  it('turns away what is not a picture, or too heavy', () => {
    const reasons = [
      turnedAway({ uri: 'a', mimeType: 'application/pdf' }, 100),
      turnedAway({ uri: 'a', mimeType: 'image/png', fileSize: 101 }, 100),
      turnedAway({ uri: 'a' }, 100),
    ];
    expect(reasons).toEqual(['notPicture', 'tooBig', undefined]);
  });
});
