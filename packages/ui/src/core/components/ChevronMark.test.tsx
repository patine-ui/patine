import { StyleSheet } from 'react-native';

import { styles } from './components.styles';

// React Native swaps a left border with a right one inside a right-to-left box, which would turn these marks a quarter round.
it('drawn marks keep their own direction right to left', () => {
  for (const mark of [styles.chevronMark, styles.disclosureChevron, styles.checkArms])
    expect(StyleSheet.flatten(mark)).toMatchObject({ direction: 'ltr' });
});
