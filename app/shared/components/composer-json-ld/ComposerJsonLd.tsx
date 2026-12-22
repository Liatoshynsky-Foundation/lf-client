import type { Locale } from 'next-intl';

interface ComposerJsonLdProps {
  lang: Locale;
}

export function ComposerJsonLd({ lang }: Readonly<ComposerJsonLdProps>) {
  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: lang === 'uk' ? 'Борис Лятошинський' : 'Borys Liatoshynsky',
    alternateName: [
      'Лятошинський',
      'Лятошинский',
      'Lyatoshynsky',
      'Борис Лятошинский',
      'Lyatoshinsky',
      'Liatoshinsky',
      'Liatoshynskyi',
      'Borys Lyatoshynsky',
      'Borys Liatoshynskyi',
      'Boris Lyatoshynsky',
      'Boris Lyatoshinsky',
      'Boris Liatoshinsky',
      'Борис Лятошинський',
      'Borys Liatoshynsky'
    ]
  };

  const json = JSON.stringify(person);

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
