import { renderToString } from 'react-dom/server';

import { Text } from '@/core/primitives/Text';
import { Image } from './Image';

const SRC = 'https://example.com/harbor.jpg';
const images = (html: string) => html.match(/<img[^>]*>/g) ?? [];

describe("Image in a server's HTML", () => {
  it('is one img with its address and alt, in a frame that says it once', () => {
    const html = renderToString(<Image src={SRC} alt="Boats in the harbor" aspectRatio={2} />);
    expect(images(html)).toHaveLength(1);
    expect(html).toMatch(new RegExp(`<img alt="Boats in the harbor"[^>]* src="${SRC}"`));
    expect(html).toMatch(/aria-label="Boats in the harbor" role="img"[^>]*><div aria-hidden="true"/);
  });

  it('keeps the placeholder over a picture that has yet to arrive', () => {
    const html = renderToString(<Image src={SRC} alt="Boats" placeholder={<Text>Loading</Text>} />);
    expect(html).toContain('Loading');
    expect(html).toMatch(/aria-busy="true"/);
    expect(html).toMatch(/opacity:0;transform:[^"]*scale\(1\.04\)/);
  });

  it('gives a decorative picture an empty alt, and hides it', () => {
    const html = renderToString(<Image src={SRC} />);
    expect(images(html)[0]).toContain('alt=""');
    expect(html).toMatch(/<div aria-busy="true" aria-hidden="true"/);
  });

  it('draws no img without a source', () => {
    expect(images(renderToString(<Image alt="Boats" />))).toHaveLength(0);
  });
});
