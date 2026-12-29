import type { ReactNode } from 'react';

import { FeelView } from '@/core/animation/feel';
import { useArriveOn } from '@/core/animation/hooks/useArriveOn';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { useTheme } from '@/core/theme/ThemeProvider';
import { Heading } from '@/foundations/text';
import { headHeight, styles } from '@/inputs/signincentered/signin.styles';
import type { SignInCenteredProps, SignInHead } from '@/inputs/signincentered/signin.types';

interface HeadProps {
  head: SignInHead;
  brand?: ReactNode;
  wide: boolean;
  height: number;
  slots: SignInCenteredProps['styles'];
}

const RISE = { y: 10 };

/** The logo, and the words over the box. They end where the box begins, so the box stays where it is however many there are. */
export const Head = ({ head, brand, wide, height, slots }: HeadProps) => {
  const { heavy } = useTheme().motion.springs;
  const title = useArriveOn(head.title, heavy, RISE);
  const line = useArriveOn(head.line, heavy, RISE);
  return (
    <View style={[styles.head, wide && styles.middle, headHeight(height)]}>
      <View>{brand}</View>
      <View style={[styles.words, wide && styles.middle]}>
        <FeelView style={title}>
          <Heading level={1} style={[styles.title, wide && styles.titleWide, wide && styles.centered, slots?.title]}>
            {head.title}
          </Heading>
        </FeelView>
        <FeelView style={line}>
          <Text color={head.warns ? 'danger' : 'textSecondary'} style={[styles.line, wide && styles.centered, slots?.line]}>
            {head.line}
          </Text>
        </FeelView>
      </View>
    </View>
  );
};
