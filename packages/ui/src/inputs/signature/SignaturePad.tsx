import type { AccessibilityActionEvent } from 'react-native';

import { Button } from '@/actions/button/Button';
import { DragArea, DragRoot } from '@/core/animation/drag';
import { CloseMark } from '@/core/components/CloseMark';
import { commonStyles, cs } from '@/core/core.styles';
import { FormValue } from '@/core/primitives/FormValue';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { ThemeScope, useLabels, useTheme } from '@/core/theme/ThemeProvider';
import { FadingInk } from './components/FadingInk';
import { Stroke } from './components/Stroke';
import { useSignaturePad } from './hooks/useSignaturePad';
import { CLEAR_ACTION, SIGNATURE_DEFAULTS, UNDO_ACTION } from './signature.constants';
import { styles, themed } from './signature.styles';
import type { SignaturePadProps } from './signature.types';
import { getPadHeight, signatureForForm } from './signature.utils';

/**
 * A pad to sign with a finger, a pen or the mouse: a smooth line that's thicker where the pen is slow, drawn with plain views. `value` is the strokes as points: turn them
 * into an SVG with `signatureToSvg` to save or upload, or a path with `signatureToPath` to draw with react-native-svg.
 */
export const SignaturePad = ({
  value,
  defaultValue,
  onValueChange,
  onBegin,
  onEnd,
  strokeColor,
  strokeWidth = SIGNATURE_DEFAULTS.strokeWidth,
  height = SIGNATURE_DEFAULTS.height,
  showClear = true,
  showUndo = true,
  disabled = false,
  labels: labelsProp,
  theme: themeProp,
  style,
  testID,
  name,
  required,
}: SignaturePadProps) => {
  const theme = useTheme(themeProp);
  const words = useLabels();
  const labels = { ...words.signature, ...labelsProp };
  const pad = useSignaturePad({ value, defaultValue, onValueChange, onBegin, onEnd, disabled });
  const color = strokeColor ?? theme.colors.text;
  const sheet = themed(theme);
  return (
    <ThemeScope theme={themeProp}>
      <View style={[cs.clip, sheet.pad, disabled && cs.disabled, style]} testID={testID}>
        <View style={[styles.surface, getPadHeight(height)]}>
          <View style={[styles.baseline, sheet.baseline]} />
          <View style={styles.cross}>
            <CloseMark size="sm" color={theme.colors.textSecondary} />
          </View>
          {pad.empty ? (
            <View style={styles.placeholderBox} pointerEvents="none">
              <Text color="textSecondary">{labels.placeholder}</Text>
            </View>
          ) : null}
          <DragRoot style={styles.canvas}>
            <DragArea gesture={pad.gesture} touchAction={disabled ? 'auto' : 'none'}>
              <View
                ref={pad.surface}
                collapsable={false}
                accessible
                aria-label={labels.label}
                aria-valuetext={pad.empty ? labels.empty : labels.signed}
                aria-disabled={disabled}
                accessibilityActions={
                  pad.empty || disabled
                    ? undefined
                    : [
                        { name: UNDO_ACTION, label: labels.undo },
                        { name: CLEAR_ACTION, label: labels.clear },
                      ]
                }
                onAccessibilityAction={(e: AccessibilityActionEvent) => {
                  if (e.nativeEvent.actionName === CLEAR_ACTION) pad.clear();
                  if (e.nativeEvent.actionName === UNDO_ACTION) pad.undo();
                }}
                role="img"
                style={[styles.canvas, cs.ltr, !disabled && styles.drawable]}
                testID={testID ? `${testID}-canvas` : undefined}
              >
                {pad.gone.strokes.length ? (
                  <FadingInk key={`gone-${pad.gone.id}`} strokes={pad.gone.strokes} color={color} width={strokeWidth} />
                ) : null}
                {pad.strokes.map((stroke, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: strokes only grow at the end, or clear all at once.
                  <Stroke key={i} stroke={stroke} color={color} width={strokeWidth} />
                ))}
                <Stroke stroke={pad.current} color={color} width={strokeWidth} />
              </View>
            </DragArea>
          </DragRoot>
        </View>
        {(showClear || showUndo) && pad.signable ? (
          <View style={[styles.buttons, commonStyles(theme).hairlineTop]}>
            {showUndo ? (
              <Button variant="ghost" size="sm" disabled={pad.empty || disabled} onPress={pad.undo}>
                {labels.undo}
              </Button>
            ) : null}
            {showClear ? (
              <Button variant="ghost" size="sm" disabled={pad.empty || disabled} onPress={pad.clear}>
                {labels.clear}
              </Button>
            ) : null}
          </View>
        ) : null}
      </View>
      <FormValue
        name={name}
        value={() => signatureForForm(pad.strokes, { height, color: strokeColor, strokeWidth })}
        required={required}
        disabled={disabled}
        onReset={pad.reset}
      />
    </ThemeScope>
  );
};
