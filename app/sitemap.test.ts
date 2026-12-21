import sitemap from './sitemap';

const mockGetPublishedIndexation = jest.fn();

jest.mock('next/headers', () => ({
  headers: async () =>
    new Map([
      ['host', 'liatoshynsky.com'],
      ['x-forwarded-proto', 'https']
    ])
}));

jest.mock('~/di/container', () => ({
  createRequestContainer: () => ({
    resolve: () => ({ getPublishedIndexation: mockGetPublishedIndexation })
  })
}));

const baseUrl = 'https://liatoshynsky.com';
const paths = [
  '',
  '/artistry',
  '/biography',
  '/research',
  '/about-us',
  '/archive',
  '/cooperation',
  '/news',
  '/contacts',
  '/war-in-ukraine',
  '/support-us',
  '/privacy-policy',
  '/terms'
];

describe('sitemap', () => {
  it('lists exactly 13 public pages in both languages with reciprocal alternates', async () => {
    mockGetPublishedIndexation.mockResolvedValueOnce([
      { slug: 'about-us', allowIndexation: { en: true, uk: true } },
      { slug: 'news/some-article' }
    ]);

    const entries = await sitemap();
    const urls = entries.map(({ url }) => url);

    expect(urls).toHaveLength(26);
    expect(new Set(urls).size).toBe(26);
    for (const path of paths) {
      const languages = { en: `${baseUrl}/en${path}`, uk: `${baseUrl}/uk${path}` };
      for (const url of Object.values(languages)) {
        expect(entries.find((entry) => entry.url === url)?.alternates?.languages).toEqual(languages);
      }
    }
  });

  it.each(['en', 'uk'])('excludes the noindex %s URL and its hreflang while keeping the other locale', async (lang) => {
    mockGetPublishedIndexation.mockResolvedValueOnce([{ slug: 'about-us', allowIndexation: { [lang]: false } }]);

    const entries = await sitemap();
    const other = lang === 'uk' ? 'en' : 'uk';
    const url = `${baseUrl}/${other}/about-us`;

    expect(entries).toHaveLength(25);
    expect(entries.map((entry) => entry.url)).not.toContain(`${baseUrl}/${lang}/about-us`);
    expect(entries.find((entry) => entry.url === url)?.alternates?.languages).toEqual({ [other]: url });
  });

  it('omits a page entirely when both locales are disabled', async () => {
    mockGetPublishedIndexation.mockResolvedValueOnce([{ slug: 'news', allowIndexation: { uk: false, en: false } }]);

    const entries = await sitemap();

    expect(entries).toHaveLength(24);
    expect(entries.some(({ url }) => url.endsWith('/news'))).toBe(false);
  });
});
