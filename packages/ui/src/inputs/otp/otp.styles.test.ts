import { lightTheme } from '@/core/theme/theme.constants';

describe('InputOTP row direction', () => {
  const rowOn = (web: boolean) => {
    let row: object = {};
    jest.isolateModules(() => {
      jest.doMock('@/core/core.constants', () => ({
        ...jest.requireActual('@/core/core.constants'),
        IS_WEB: web,
      }));
      row = require('./otp.styles').styles.row;
    });
    return row;
  };

  it('keeps codes left to right with writingDirection on the web, where `direction` is not a style react-native-web knows', () => {
    expect(rowOn(true)).toMatchObject({ writingDirection: 'ltr' });
    expect(rowOn(true)).not.toHaveProperty('direction');
  });

  it('uses direction on iOS and Android', () => {
    expect(rowOn(false)).toMatchObject({ direction: 'ltr' });
  });
});

describe('InputOTP box', () => {
  it('is a big field: 56 high and at most as wide', () => {
    const { styles, themed } = require('./otp.styles') as typeof import('./otp.styles');
    expect(themed(lightTheme).cell).toMatchObject({ height: 56 });
    expect(styles.cell).toMatchObject({ maxWidth: 56 });
  });
});
