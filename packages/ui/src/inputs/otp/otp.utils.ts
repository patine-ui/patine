import { OTP_DROPPED_CHARS, SECURE_DOT } from './otp.constants';
import type { OtpCellState, OtpInputMode } from './otp.types';

/** The code in what was typed or pasted: only the characters the mode allows, at most `length` of them. */
export const sanitizeCode = (text: string, length: number, mode: OtpInputMode) =>
  text.replace(OTP_DROPPED_CHARS[mode], '').slice(0, length);

/**
 * The code after the field that held `code` came to hold `text`. A whole code that was pasted takes the place of what was there; less
 * than one goes in where the caret was.
 */
export const readCode = (text: string, code: string, length: number, mode: OtpInputMode) => {
  const shorter = Math.min(text.length, code.length);
  let start = 0;
  while (start < shorter && text[start] === code[start]) start++;
  let end = 0;
  while (end < shorter - start && text[text.length - 1 - end] === code[code.length - 1 - end]) end++;
  const added = sanitizeCode(text.slice(start, text.length - end), length, mode);
  return added.length === length ? added : sanitizeCode(text, length, mode);
};

/** One cell per character. The focused one is the next to fill, or the last once the code is complete. */
export const getCells = (code: string, length: number, focused: boolean, secure: boolean): OtpCellState[] => {
  const next = Math.min(code.length, length - 1);
  return Array.from({ length }, (_, i) => {
    const char = code[i] ?? '';
    const isFocused = focused && i === next;
    return {
      key: String(i),
      char: char && secure ? SECURE_DOT : char,
      focused: isFocused,
      filled: char !== '',
      caret: isFocused && char === '',
    };
  });
};
