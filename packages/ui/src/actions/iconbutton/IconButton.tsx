import { Button } from '@/actions/button/Button';
import { useTheme } from '@/core/theme/ThemeProvider';
import { ICON_BUTTON_SHAPE, ICON_BUTTON_SIZE } from './iconbutton.constants';
import { themed } from './iconbutton.styles';
import type { IconButtonProps } from './iconbutton.types';

/** A button that is only an icon: close, share, add. It's a Button in every way but its shape, and it must have a name. */
export const IconButton = ({ size = 'default', shape = ICON_BUTTON_SHAPE.square, theme, style, ...rest }: IconButtonProps) => (
  <Button {...rest} theme={theme} size={ICON_BUTTON_SIZE[size]} style={[themed(useTheme(theme))[shape], style]} />
);

// As Button's: a DropdownMenu or a ListItem takes it as a control of its own instead of wrapping it.
IconButton.pressable = true;
