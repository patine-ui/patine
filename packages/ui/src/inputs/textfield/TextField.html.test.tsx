import { renderToString } from 'react-dom/server';

import { TextArea } from './TextArea';
import { TextField } from './TextField';

describe("A field's label in a server's HTML", () => {
  it.each([
    ['TextField', TextField],
    ['TextArea', TextArea],
  ])('of a %s is a real one, for its input', (_, Field) => {
    const html = renderToString(<Field label="Email" />);
    const id = html.match(/<label for="([^"]+)"/)?.[1];
    expect(id).toBeTruthy();
    expect(html).toMatch(new RegExp(`<(input|textarea)[^>]* id="${id}"`));
  });

  it("keeps the caller's id", () => {
    expect(renderToString(<TextField label="Email" id="mail" />)).toMatch(/<label for="mail".*<input[^>]* id="mail"/);
  });
});
