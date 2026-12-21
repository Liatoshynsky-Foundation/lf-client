import { localizePartners, type Partner } from './partners.data';

const partners: Partner[] = [
  { id: 'withEn', name: 'With En', img: '/uk.svg', imgEn: '/en.svg', link: 'https://a.com' },
  { id: 'withoutEn', name: 'Without En', img: '/common.png', link: 'https://b.com' }
];

describe('localizePartners', () => {
  it('uses the English logo on the English version', () => {
    const [withEn, withoutEn] = localizePartners(partners, 'en');

    expect(withEn.img).toBe('/en.svg');
    expect(withoutEn.img).toBe('/common.png');
  });

  it('keeps the default logo on the Ukrainian version', () => {
    expect(localizePartners(partners, 'uk')).toEqual(partners);
  });
});
