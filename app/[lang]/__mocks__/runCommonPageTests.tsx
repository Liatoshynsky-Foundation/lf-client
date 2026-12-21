import { render, screen } from '@testing-library/react';
import { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { LocalizedPageProps } from '~/types/types/language';

import { createSeoMeta } from '~/lib/utils/createSeoMeta';
import { getDraftId } from '~/lib/utils/getDraftId';
import { resolvePageData } from '~/services/pages-data/resolvePageData';
import PageBuilder from '~/shared/components/page-builder/PageBuilder';

jest.mock('~/shared/components/page-builder/PageBuilder');

jest.mock('next-intl/server', () => ({
  setRequestLocale: jest.fn(),
  getTranslations: jest.fn()
}));

jest.mock('~/utils/createSeoMeta', () => ({
  createSeoMeta: jest.fn((meta) => meta)
}));

jest.mock('~/shared/components/constants/routes', () => ({
  ROUTES: {
    ABOUT_US: '/about-us',
    PRIVACY_POLICY: '/privacy-policy',
    HOME: '/'
  }
}));

export const testPassLangSlugToPageBuilder = async (
  PageComponent: ({ params }: Readonly<LocalizedPageProps>) => Promise<React.JSX.Element>,
  slug: string,
  lang: 'uk' | 'en' = 'uk'
) => {
  const ui = await PageComponent({
    params: Promise.resolve({
      lang
    }),
    searchParams: Promise.resolve({})
  });

  render(ui);

  expect(PageBuilder).toHaveBeenCalledWith(
    expect.objectContaining({
      lang,
      slug,
      renderBlock: expect.any(Function)
    }),
    undefined
  );
  expect(screen.getByTestId('pagebuilder')).toBeInTheDocument();
  expect(screen.getByTestId('pagebuilder-lang')).toHaveTextContent(JSON.stringify(lang));
  expect(screen.getByTestId('pagebuilder-slug')).toHaveTextContent(JSON.stringify(slug));
};

export const testGeneratePageMetadata = async (
  generateMetadata: (params: Readonly<LocalizedPageProps>) => Promise<Metadata>,
  translationKey: string,
  expectedUrl: string
) => {
  const mockT = jest.fn((key) => `translated_${key}`);
  (getTranslations as jest.Mock).mockResolvedValueOnce(mockT);
  const meta = await generateMetadata({ params: Promise.resolve({ lang: 'en' }), searchParams: Promise.resolve({}) });
  expect(setRequestLocale).toHaveBeenCalledWith('en');

  expect(getTranslations).toHaveBeenCalledWith(translationKey);

  expect(mockT).toHaveBeenCalledWith('title');
  expect(mockT).toHaveBeenCalledWith('description');

  expect(createSeoMeta).toHaveBeenCalledWith({
    title: 'translated_title',
    description: 'translated_description',
    url: expectedUrl,
    locale: 'en'
  });

  expect(meta).toEqual(
    expect.objectContaining({
      title: 'translated_title',
      description: 'translated_description',
      url: expectedUrl,
      locale: 'en',
      robots: 'index, follow'
    })
  );
};

interface TestReturnBlockRendererArgs {
  PageComponent: ({ params }: Readonly<LocalizedPageProps>) => Promise<React.JSX.Element>;
  rendererKeys: string[];
  namesMap?: Record<string, string>;
  title?: string;
}

export const testReturnBlockRenderer = async ({
  PageComponent,
  rendererKeys,
  namesMap,
  title
}: TestReturnBlockRendererArgs) => {
  const Page = await PageComponent({ params: Promise.resolve({ lang: 'en' }), searchParams: Promise.resolve({}) });
  const mockBlocks = { IntroSection: { title: 'Test' } } as unknown;

  const renderedBlockElement = Page.props.renderBlock({
    blockId: 'IntroSection',
    blocks: mockBlocks,
    title: 'Global Title',
    uniqueRenderKey: 'key-1'
  });

  const expectedRendererMap: Record<string, unknown> = {};
  rendererKeys.forEach((key) => {
    expectedRendererMap[key] = expect.any(Function);
  });

  const expectedProps: Record<string, unknown> = {
    blockId: 'IntroSection',
    blocks: mockBlocks,
    rendererMap: expect.objectContaining(expectedRendererMap)
  };

  if (title) {
    expectedProps.title = title;
  }

  if (namesMap) {
    expectedProps.namesMap = expect.objectContaining(namesMap);
  }

  expect(renderedBlockElement.props).toEqual(expect.objectContaining(expectedProps));
};

export const testPassDraftIdToResolvePageData = async (
  generateMetadata: (props: Readonly<LocalizedPageProps>) => Promise<Metadata>,
  slug: string,
  draftId: string,
  lang: 'uk' | 'en' = 'uk'
) => {
  const searchParams = { draftId };

  (getTranslations as jest.Mock).mockResolvedValue((key: string) => key);

  (getDraftId as jest.Mock).mockReturnValue(draftId);
  (resolvePageData as jest.Mock).mockResolvedValue({
    isError: true,
    error: 'Test error'
  });

  await generateMetadata({
    params: Promise.resolve({ lang }),
    searchParams: Promise.resolve(searchParams)
  });

  expect(getDraftId).toHaveBeenCalledWith(searchParams);
  expect(resolvePageData).toHaveBeenCalledWith(slug, lang, draftId);
};
