import { FeelImage } from '@/core/animation/feel';
import { useDirection } from '@/core/theme/ThemeProvider';
import { MARKS, type MarkName } from '@/inputs/signincentered/marks.constants';
import { markInk, markSize, styles } from '@/inputs/signincentered/signin.styles';

interface SignInMarkProps {
  name: MarkName;
  size?: number;
  /** Leave it out for a mark with colors of its own */
  color?: string;
}

/** One of the marks on its buttons. The words beside it say the same. */
export const SignInMark = ({ name, size = 20, color }: SignInMarkProps) => {
  const turned = useDirection() === 'rtl' && (name === 'arrowLeft' || name === 'arrowRight');
  return (
    <FeelImage
      aria-hidden
      source={MARKS[name]}
      resizeMode="contain"
      style={[markSize(size), color ? markInk(color) : null, turned && styles.turned]}
    />
  );
};
