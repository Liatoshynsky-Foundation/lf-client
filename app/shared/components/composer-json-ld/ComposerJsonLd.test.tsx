import { renderToStaticMarkup } from 'react-dom/server.node';

import { ComposerJsonLd } from './ComposerJsonLd';

const expectedNames = [
  'Лятошинський',
  'Лятошинский',
  'Борис Лятошинський',
  'Борис Лятошинский',
  'Lyatoshynsky',
  'Lyatoshinsky',
  'Liatoshinsky',
  'Liatoshynskyi',
  'Borys Liatoshynsky',
  'Borys Lyatoshynsky',
  'Borys Liatoshynskyi',
  'Boris Lyatoshynsky',
  'Boris Lyatoshinsky',
  'Boris Liatoshinsky'
];

describe('ComposerJsonLd', () => {
  it.each([
    ['uk', 'Борис Лятошинський'],
    ['en', 'Borys Liatoshynsky']
  ] as const)('renders only a JSON-LD Person script with all alternative names for %s', (lang, name) => {
    const html = renderToStaticMarkup(<ComposerJsonLd lang={lang} />);
    const container = document.createElement('div');
    container.innerHTML = html;

    expect(container.childNodes).toHaveLength(1);
    const script = container.querySelector('script[type="application/ld+json"]');
    expect(script).not.toBeNull();

    const person = JSON.parse(script?.textContent ?? '');
    expect(person).toMatchObject({
      '@context': 'https://schema.org',
      '@type': 'Person',
      name
    });
    expect(person.alternateName).toHaveLength(expectedNames.length);
    expect(person.alternateName).toEqual(expect.arrayContaining(expectedNames));
  });
});
