import { StyleSheet } from 'react-native';

import { render } from '@testing-library/react-native';

import { CheckMark } from './CheckMark';

/** The box and the arms inside it, as they are drawn. */
const drawnAt = async (size?: number) => {
  const { root } = await render(<CheckMark on size={size} />);
  const arms = root?.children[0];
  if (!root || !arms || typeof arms === 'string') throw new Error('no mark');
  return {
    box: StyleSheet.flatten(root.props.style),
    arms: StyleSheet.flatten(arms.props.style),
  };
};

describe('CheckMark', () => {
  it('is 18 by itself, and drawn larger with its line rather than scaled up', async () => {
    const small = await drawnAt();
    const large = await drawnAt(36);
    expect(small.box).toMatchObject({ width: 18, height: 18 });
    expect(large.box).toMatchObject({ width: 36, height: 36 });
    expect(large.arms).toMatchObject({
      width: small.arms.width * 2,
      height: small.arms.height * 2,
      borderRightWidth: small.arms.borderRightWidth * 2,
      borderBottomWidth: small.arms.borderBottomWidth * 2,
    });
    expect(large.arms.transform).toEqual(small.arms.transform);
  });
});
