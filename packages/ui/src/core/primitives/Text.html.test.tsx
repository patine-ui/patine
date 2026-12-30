import { renderToString } from 'react-dom/server';

import { Text } from './Text';

describe("Text in a server's HTML", () => {
  it('is a paragraph when it says so, and a word in it a span', () => {
    const html = renderToString(
      <Text role="paragraph">
        Words, <Text weight="bold">bold</Text>
      </Text>
    );
    expect(html).toMatch(/^<p [^>]*>Words, <span [^>]*>bold<\/span><\/p>$/);
  });

  it('is a div otherwise', () => {
    expect(renderToString(<Text>Words</Text>)).toMatch(/^<div /);
  });
});
