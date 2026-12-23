import { useState } from 'react';

import { Text } from '@/core/primitives/Text';
import { Touchable } from '@/core/primitives/Touchable';
import { useLabels, useTheme } from '@/core/theme/ThemeProvider';
import { styles, themed } from '@/navigation/appshell/appshell.styles';

/** The first stop of the Tab key on the web, seen only then: past the navigation, to the view. */
export const SkipLink = ({ onPress }: { onPress: () => void }) => {
  const sheet = themed(useTheme());
  const words = useLabels();
  const [focused, setFocused] = useState(false);
  return (
    <Touchable
      role="link"
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={[styles.skip, sheet.skip, !focused && styles.skipAway]}
    >
      <Text size="sm" weight="semibold" style={sheet.actionLabel}>
        {words.skipToContent}
      </Text>
    </Touchable>
  );
};
