import { matchOptions, stepRow } from './combobox.utils';

const OPTIONS = ['Lisbon', 'London', 'Milan'].map((label) => ({
  label,
  value: label,
}));
const starts = (option: { label: string }, query: string) => option.label.startsWith(query);

describe('matchOptions', () => {
  it('keeps all until something is typed', () => {
    expect(matchOptions(OPTIONS, null, starts)).toBe(OPTIONS);
    expect(matchOptions(OPTIONS, '  ', starts)).toBe(OPTIONS);
    expect(matchOptions(OPTIONS, 'L', starts)).toHaveLength(2);
  });
});

describe('stepRow', () => {
  const rows = [{ disabled: true }, {}, { disabled: true }, {}];

  it('skips disabled rows and wraps around', () => {
    expect(stepRow(rows, -1, 1)).toBe(1);
    expect(stepRow(rows, 1, 1)).toBe(3);
    expect(stepRow(rows, 3, 1)).toBe(1);
    expect(stepRow(rows, 1, -1)).toBe(3);
    expect(stepRow(rows, -1, -1)).toBe(3);
  });

  it('is none with nothing to land on', () => {
    expect(stepRow([], -1, 1)).toBe(-1);
    expect(stepRow([{ disabled: true }], -1, 1)).toBe(-1);
  });
});
