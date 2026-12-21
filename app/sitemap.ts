import { MetadataRoute } from 'next';
import { headers } from 'next/headers';

import { createRequestContainer } from '~/di/container';
import { ROUTES } from '~/shared/components/constants/routes';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const headersList = await headers();
  const hostName = headersList.get('host') ?? 'localhost:3000';
  const protocol = headersList.get('x-forwarded-proto') ?? 'http';
  const baseUrl = `${protocol}://${hostName}`;

  const languages = ['en', 'uk'] as const;
  const staticPages = [
    '',
    ROUTES.ARTISTRY,
    ROUTES.WAR_IN_UKRAINE,
    ROUTES.BIOGRAPHY,
    ROUTES.RESEARCH,
    ROUTES.ABOUT_US,
    ROUTES.ARCHIVE,
    ROUTES.COOPERATION,
    ROUTES.NEWS,
    ROUTES.CONTACTS,
    ROUTES.SUPPORT_US,
    ROUTES.PRIVACY_POLICY,
    ROUTES.TERMS
  ];

  const pages = await createRequestContainer().resolve('pagesDataRepo').getPublishedIndexation();
  const indexation = new Map(pages.map(({ slug, allowIndexation }) => [slug, allowIndexation]));

  const staticRoutes: MetadataRoute.Sitemap = [];

  for (const page of staticPages) {
    const settings = indexation.get(page.slice(1));
    const locales = languages.filter((lang) => settings?.[lang] !== false);
    const alternates = Object.fromEntries(locales.map((lang) => [lang, `${baseUrl}/${lang}${page}`]));

    for (const lang of locales) {
      staticRoutes.push({
        url: alternates[lang],
        lastModified: new Date(),
        changeFrequency: page === '' ? 'daily' : 'monthly',
        priority: page === '' ? 1.0 : 0.8,
        alternates: { languages: alternates }
      });
    }
  }

  return staticRoutes;
}
