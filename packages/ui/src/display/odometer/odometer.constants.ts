/** A line's height as a share of the type size: the window one digit shows through. */
export const LINE_RATIO = 1.25;

/** The type step a size in points starts from. */
export const LARGEST_STEP = 'hero';

/** The digits a column holds, one to a line, with a second 0 after the 9 to roll on to. */
export const DIGITS = '0\n1\n2\n3\n4\n5\n6\n7\n8\n9\n0';

/** The column of a place on its way in or out: the zeros it passes are blank, so 99 never reads as 099. */
export const UNPADDED_DIGITS = DIGITS.replaceAll('0', '\u00a0');
