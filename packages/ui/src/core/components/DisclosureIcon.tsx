import { FeelView } from '@/core/animation/feel';
import { useTurnStyle } from '@/core/animation/hooks/useTurnStyle';
import { DISCLOSURE_CHEVRON } from '@/core/core.constants';
import type { DisclosureIconProps } from '@/core/core.types';
import { View } from '@/core/primitives/View';
import { styles, themed } from './components.styles';

const STILL = { closed: 0, open: 0 };

/**
 * The icon that shows whether something is open: a drawn chevron by default, or any node, turned between two angles as it
 * opens. `renderIcon` draws it from the open state instead, unturned. Hidden from screen readers; the trigger says expanded.
 */
export const DisclosureIcon = ({ open, theme, icon, renderIcon, rotation, defaultRotation, hover }: DisclosureIconProps) => {
  const turn = renderIcon ? STILL : (rotation ?? defaultRotation) || STILL;
  // Only the chevron points somewhere to dip to.
  const dip = renderIcon || icon !== undefined || rotation !== undefined ? 0 : DISCLOSURE_CHEVRON.dip;
  const turned = useTurnStyle(open, theme.motion.springs.snap, hover, dip, turn);
  if (icon === null && !renderIcon) return null;
  return (
    <FeelView aria-hidden style={[styles.disclosureIcon, turned]}>
      {renderIcon ? renderIcon({ open }) : (icon ?? <View style={[styles.disclosureChevron, themed(theme).disclosureChevron]} />)}
    </FeelView>
  );
};
