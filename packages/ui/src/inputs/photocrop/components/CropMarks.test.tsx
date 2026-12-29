import { StyleSheet } from 'react-native';

import { render, screen } from '@testing-library/react-native';

import { View } from '@/core/primitives/View';
import { CropMark } from './CropMarks';

describe('CropMark', () => {
  it('draws the large camera at its size: iOS makes a small one scaled up jagged', async () => {
    await render(
      <View testID="mark">
        <CropMark name="camera" large />
      </View>
    );
    const drawn = JSON.stringify(screen.toJSON());
    expect(drawn).not.toContain('scale');
    const [box] = screen.getByTestId('mark').children;
    expect(typeof box === 'object' && StyleSheet.flatten(box.props.style).width).toBe(50);
  });
});
