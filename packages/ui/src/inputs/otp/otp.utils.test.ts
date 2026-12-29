import { getCells, readCode, sanitizeCode } from './otp.utils';

describe('sanitizeCode', () => {
  it('keeps the digits of a pasted message, up to the length', () => {
    expect(sanitizeCode('Your code is 123-456', 6, 'numeric')).toBe('123456');
    expect(sanitizeCode('1234567', 6, 'numeric')).toBe('123456');
    expect(sanitizeCode('ab', 6, 'numeric')).toBe('');
  });

  it('keeps letters and digits in text mode, as typed', () => {
    expect(sanitizeCode('a1-B2 c3!', 6, 'text')).toBe('a1B2c3');
  });
});

describe('readCode', () => {
  const read = (text: string, code: string) => readCode(text, code, 6, 'numeric');

  it('puts a whole pasted code in the place of what was there', () => {
    expect(read('125Your code is 481 902', '125')).toBe('481902');
    expect(read('125125902', '125')).toBe('125902');
    expect(read('12Your code is 481 9025', '125')).toBe('481902');
    expect(read('125390481902', '125390')).toBe('481902');
  });

  it('puts less than a code where the caret was', () => {
    expect(read('12590', '125')).toBe('12590');
    expect(read('19025', '125')).toBe('19025');
    expect(read('125481', '125')).toBe('125481');
  });

  it('types, deletes and takes the code the phone fills in', () => {
    expect(read('1253', '125')).toBe('1253');
    expect(read('12', '125')).toBe('12');
    expect(read('1253907', '125390')).toBe('125390');
    expect(read('481902', '12')).toBe('481902');
    expect(read('', '125')).toBe('');
  });
});

describe('getCells', () => {
  it('focuses the next empty cell and draws the caret there', () => {
    const cells = getCells('12', 4, true, false);
    expect(cells.map((c) => c.char)).toEqual(['1', '2', '', '']);
    expect(cells.map((c) => c.focused)).toEqual([false, false, true, false]);
    expect(cells.map((c) => c.caret)).toEqual([false, false, true, false]);
    expect(cells.map((c) => c.filled)).toEqual([true, true, false, false]);
  });

  it('keeps the last cell focused without a caret once the code is complete', () => {
    const cells = getCells('1234', 4, true, false);
    expect(cells[3]).toMatchObject({ focused: true, caret: false, filled: true });
  });

  it('focuses nothing while the field is blurred, and hides characters when secure', () => {
    const cells = getCells('12', 4, false, true);
    expect(cells.some((c) => c.focused || c.caret)).toBe(false);
    expect(cells.map((c) => c.char)).toEqual(['•', '•', '', '']);
  });
});
