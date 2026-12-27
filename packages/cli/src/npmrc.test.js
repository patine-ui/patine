const { parseKey, setLine, tokenLine, valueIn } = require('./npmrc');

it.each([
  ['an empty file', '', 'a=1\n'],
  ['other lines, which stay', '# mine\nb = 2\n', '# mine\nb = 2\na=1\n'],
  ['a file without a last newline', 'b=2', 'b=2\na=1\n'],
  ['an old value, once', 'a=0\nb=2\na = 5\n', 'b=2\na=1\n'],
  ['Windows line endings', 'b=2\r\n', 'b=2\r\na=1\r\n'],
])('sets a line in %s', (_, before, after) => expect(setLine(before, 'a', '1')).toBe(after));

it.each([
  ['a=1', '1'],
  ['a = "1"', '1'],
  // biome-ignore lint/suspicious/noTemplateCurlyInString: .npmrc's own syntax
  ['a=${KEY}', 'from-env'],
  // biome-ignore lint/suspicious/noTemplateCurlyInString: .npmrc's own syntax
  ['a=${NONE}', '${NONE}'],
  ['a=0\r\na=1\r\n', '1'],
  ['#a=1\nb=2', undefined],
])('reads %p', (text, value) => expect(valueIn(text, 'a', { KEY: 'from-env' })).toBe(value));

it("names the token line after the registry's host, port and path", () => {
  expect(tokenLine('http://localhost:8787')).toBe('//localhost:8787/npm/:_authToken');
});

it.each(['', 'short', 'two words-here', 'line\nbreak-key', 'a=b=c=d=e'])('refuses %p as a key', (text) =>
  expect(() => parseKey(text)).toThrow("doesn't look like a license key")
);
