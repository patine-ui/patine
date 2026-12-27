import type { KeyDownEvent } from 'react-native';

import type { WebElement } from '@/core/core.types';
import { NO_SPACE_ROLES } from './a11y.constants';

/**
 * The presses React Native Web leaves out: Space on anything but a button, as the browser's own checkboxes, radios and
 * tabs take it, and Enter on a link with an `onPress` and no address. A key held down presses once.
 */
export const pressWithKeys = (e: KeyDownEvent) => {
  if (e.target !== e.currentTarget) return;
  const { key, repeat } = e.nativeEvent;
  const pressed = e.currentTarget as unknown as WebElement;
  const role = pressed.getAttribute('role') ?? '';
  const missed = key === ' ' ? !NO_SPACE_ROLES.includes(role) : key === 'Enter' && role === 'link' && pressed.tagName !== 'A';
  if (!missed) return;
  e.preventDefault();
  e.stopPropagation();
  if (!repeat) pressed.click();
};
