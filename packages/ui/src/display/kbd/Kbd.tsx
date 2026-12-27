import { Fragment } from 'react';

import { IS_WEB } from '@/core/core.constants';
import { cs } from '@/core/core.styles';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { ThemeScope, useLabels, useTheme } from '@/core/theme/ThemeProvider';
import { KBD_SIZE } from './kbd.constants';
import { styles, themed } from './kbd.styles';
import type { KbdProps } from './kbd.types';
import { speakKeys } from './kbd.utils';

/**
 * A keyboard key, or a shortcut of several: <Kbd keys={['⌘', 'K']} />. Drawn as a keycap. Screen
 * readers say the symbols as words: "Command K".
 */
export const Kbd = ({ children, keys, separator, size = 'md', theme: themeProp, style, styles: slots, ...rest }: KbdProps) => {
  const theme = useTheme(themeProp);
  const words = useLabels();
  const box = KBD_SIZE[size];
  const all = keys ?? (children ? [children] : []);
  return (
    <ThemeScope theme={themeProp}>
      <View
        accessible
        role={IS_WEB ? 'img' : undefined}
        aria-label={speakKeys(all, words.keys)}
        style={[styles.row, cs.ltr, style]}
        {...rest}
      >
        {all.map((key, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: a shortcut can repeat a key.
          <Fragment key={i}>
            {i > 0 && separator ? (
              <Text size={box.text} color="textSecondary">
                {separator}
              </Text>
            ) : null}
            <View style={[styles.key, styles[size], themed(theme).key]}>
              <Text size={box.text} weight="medium" color="textSecondary" style={[themed(theme).text, slots?.text]}>
                {key}
              </Text>
            </View>
          </Fragment>
        ))}
      </View>
    </ThemeScope>
  );
};
