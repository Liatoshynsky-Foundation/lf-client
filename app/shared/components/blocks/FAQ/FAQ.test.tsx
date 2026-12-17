import { fireEvent, render, screen } from '@testing-library/react';
import type { JSONContent } from '@tiptap/core';
import { ComponentType } from 'react';

import Faq from './FAQ';

import type { FaqItemDTO } from '~/domain/dto/faq.dto';
import useBreakpoints from '~/shared/hooks/use-breakpoints/useBreakpoints';

jest.mock('~/shared/hooks/use-breakpoints/useBreakpoints', () => jest.fn());

jest.mock('~/ds-components/copy-link/CopyLink');
const mockCopyLinkModule = jest.requireMock('~/ds-components/copy-link/CopyLink') as {
  setMockIsMobile: (val: boolean) => void;
};
const { setMockIsMobile } = mockCopyLinkModule;

let currentLocale = 'en';

jest.mock('next-intl', () => ({
  useLocale: () => currentLocale,
  useTranslations: () => {
    const translations: Record<string, string> = {
      title: 'FAQ Title',
      'subtitle.question': 'Have a question?',
      'subtitle.answer': 'Here is the answer',
      phoneCopiedAlert: 'Phone copied!',
      'items.refund.title': 'Refund question',
      'items.refund.content': 'Refund answer'
    };

    const translate = (key: string) => translations[key] || key;
    translate.rich = (key: string) => translations[key] || key;

    return translate;
  }
}));

jest.mock('~/shared/hooks/is-mounted/useIsMounted', () => ({
  useIsMounted: () => true
}));

Object.assign(navigator, {
  clipboard: {
    writeText: jest.fn()
  }
});

jest.mock('~/public/icons/phone.svg', () => ({
  __esModule: true,
  default: () => <svg data-testid="phone-icon" />
}));

jest.mock('~/public/icons/mail.svg', () => ({
  __esModule: true,
  default: () => <svg data-testid="mail-icon" />
}));

jest.mock('~/components/colored-svg/ColoredSvg', () => ({
  Svg: ({ Component, alt }: { Component: ComponentType; alt?: string }) => (
    <div data-testid="svg-wrapper">
      <Component />
      {alt}
    </div>
  )
}));

const mockFaqData = {
  contacts: {
    phone: '+3800000000',
    email: 'test@email.com'
  }
};

const createDoc = (text: string): JSONContent => ({
  type: 'doc',
  content: [{ type: 'paragraph', content: [{ type: 'text', text }] }]
});

const mockFaqItems: FaqItemDTO[] = [
  {
    id: 'refund',
    question: { uk: 'Питання про повернення', en: 'Refund question' },
    answer: { uk: createDoc('Відповідь про повернення'), en: createDoc('Refund answer') }
  },
  {
    id: 'donation',
    question: { uk: 'Питання про донат', en: 'Donation question' },
    answer: { uk: createDoc('Відповідь про донат'), en: createDoc('Donation answer') }
  }
];

const renderFaq = ({
  data = mockFaqData,
  items = mockFaqItems,
  lang = 'en'
}: {
  data?: typeof mockFaqData | { contacts: { phone?: string | null; email?: string | null } };
  items?: FaqItemDTO[];
  lang?: 'uk' | 'en';
} = {}) => render(<Faq data={data} items={items} lang={lang} />);

describe('FAQ component', () => {
  beforeEach(() => {
    currentLocale = 'en';
    setMockIsMobile(false);
    (useBreakpoints as jest.Mock).mockReturnValue({ isMobile: false });
    jest.spyOn(window.navigator.clipboard, 'writeText').mockResolvedValue();
    jest.spyOn(window, 'alert').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should render the section title, subtitles, and translated FAQ item', () => {
    renderFaq();

    expect(screen.getByText('FAQ Title')).toBeInTheDocument();
    expect(screen.getByText('Have a question?')).toBeInTheDocument();
    expect(screen.getByText('Here is the answer')).toBeInTheDocument();
    expect(screen.getByText('Refund question')).toBeInTheDocument();
    expect(screen.getByText('Refund answer')).toBeInTheDocument();
  });

  it('should copy phone when clicking CopyLink', () => {
    renderFaq();

    const copyLinks = screen.getAllByTestId('mock-copy-link');
    const phoneCopyLink = copyLinks.find((link) => link.textContent === mockFaqData.contacts.phone);

    if (phoneCopyLink) {
      fireEvent.click(phoneCopyLink);
    }

    expect(navigator.clipboard.writeText).toHaveBeenCalledWith(mockFaqData.contacts.phone);
  });

  it('should copy email when clicking email CopyLink on desktop', () => {
    renderFaq();

    const copyLinks = screen.getAllByTestId('mock-copy-link');
    const emailCopyLink = copyLinks.find((link) => link.textContent === mockFaqData.contacts.email);

    expect(emailCopyLink).toBeInTheDocument();

    if (emailCopyLink) {
      fireEvent.click(emailCopyLink);
    }

    expect(navigator.clipboard.writeText).toHaveBeenCalledWith(mockFaqData.contacts.email);
  });

  it('should use tel: link when on mobile', () => {
    setMockIsMobile(true);
    (useBreakpoints as jest.Mock).mockReturnValue({ isMobile: true });
    renderFaq();
    const phoneLink = screen.getByText(mockFaqData.contacts.phone);
    expect(phoneLink.closest('a')).toHaveAttribute('href', `tel:${mockFaqData.contacts.phone}`);
  });

  it('should render email as link on mobile', () => {
    setMockIsMobile(true);
    (useBreakpoints as jest.Mock).mockReturnValue({ isMobile: true });
    renderFaq();
    const emailLink = screen.getByText(mockFaqData.contacts.email).closest('a');
    expect(emailLink).not.toBeNull();
    expect(emailLink).toHaveAttribute('href', `mailto:${mockFaqData.contacts.email}`);
  });

  it('renders complete records in their saved order for the selected language', () => {
    renderFaq({ data: { contacts: {} } });

    expect(screen.getAllByRole('button').map((button) => button.textContent?.trim())).toEqual([
      'Refund question',
      'Donation question'
    ]);
  });

  it.each([
    ['uk', 'Питання тільки українською', 'Відповідь українською', 'Donation question', 'Порожній абзац'],
    ['en', 'Donation question', 'Donation answer', 'Питання тільки українською', 'Empty paragraph question']
  ] as const)(
    'filters questions and answers using only %s content',
    (lang, expectedQuestion, expectedAnswer, hiddenQuestion, emptyParagraphQuestion) => {
      const items: FaqItemDTO[] = [
        {
          id: 'uk-only',
          question: { uk: 'Питання тільки українською', en: '' },
          answer: { uk: createDoc('Відповідь українською'), en: createDoc('') }
        },
        {
          id: 'en-only',
          question: { uk: '  \n ', en: 'Donation question' },
          answer: { uk: createDoc('   '), en: createDoc('Donation answer') }
        },
        {
          id: 'empty-paragraphs',
          question: { uk: 'Порожній абзац', en: 'Empty paragraph question' },
          answer: {
            uk: { type: 'doc', content: [{ type: 'paragraph' }] },
            en: { type: 'doc', content: [{ type: 'paragraph' }] }
          }
        },
        ...mockFaqItems.slice(0, 1)
      ];

      renderFaq({ data: { contacts: {} }, items, lang });

      expect(screen.getByText(expectedQuestion)).toBeInTheDocument();
      expect(screen.getByText(expectedAnswer)).toBeInTheDocument();
      expect(screen.queryByText(hiddenQuestion)).not.toBeInTheDocument();
      expect(screen.queryByText(emptyParagraphQuestion)).not.toBeInTheDocument();
    }
  );

  it('hides empty FAQ and heading but keeps populated contacts', () => {
    const incompleteItem: FaqItemDTO = {
      id: 'empty',
      question: { uk: 'Question', en: 'Question' },
      answer: { uk: createDoc(''), en: createDoc('   ') }
    };

    renderFaq({ items: [incompleteItem] });

    expect(screen.queryByTestId('Faq-titleContainer')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Question/ })).not.toBeInTheDocument();
    expect(screen.getByTestId('Faq-question')).toBeInTheDocument();
  });

  it('hides the entire section when FAQ and contacts are empty', () => {
    renderFaq({ data: { contacts: {} }, items: [] });

    expect(screen.queryByTestId('Faq')).not.toBeInTheDocument();
    expect(screen.queryByText('FAQ Title')).not.toBeInTheDocument();
  });

  it('preserves question line breaks and answer paragraphs, links, and formatting', () => {
    const question = 'How do I donate?\nWhat payment methods can I use?';
    const formattedAnswer: JSONContent = {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'Read ' },
            {
              type: 'text',
              text: 'the payment instructions',
              marks: [{ type: 'bold' }, { type: 'link', attrs: { href: 'https://example.com/donate' } }]
            }
          ]
        },
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'You can also contact us.' }]
        }
      ]
    };
    const item: FaqItemDTO = {
      id: 'formatted',
      question: { uk: question, en: question },
      answer: { uk: formattedAnswer, en: formattedAnswer }
    };

    renderFaq({ data: { contacts: {} }, items: [item] });

    const questionToggle = screen.getByRole('button');
    expect(questionToggle.textContent).toBe(question);

    fireEvent.click(questionToggle);

    const link = screen.getByRole('link', { name: 'the payment instructions' });
    expect(link).toHaveAttribute('href', 'https://example.com/donate');
    expect(link.querySelector('strong')).toHaveTextContent('the payment instructions');
    expect(screen.getByText('You can also contact us.')).toBeVisible();
  });

  it('hides empty contact details while keeping valid FAQ items visible', () => {
    renderFaq({ data: { contacts: { phone: '  ', email: null } } });

    expect(screen.queryByTestId('Faq-question')).not.toBeInTheDocument();
    expect(screen.queryByTestId('Faq-phoneLink')).not.toBeInTheDocument();
    expect(screen.queryByTestId('Faq-emailLink')).not.toBeInTheDocument();
    expect(screen.getByText('FAQ Title')).toBeInTheDocument();
    expect(screen.getByText('Refund question')).toBeInTheDocument();
    expect(screen.getByText('Refund answer')).toBeInTheDocument();
  });

  it('hides only an empty contact when another is populated', () => {
    renderFaq({ data: { contacts: { phone: '', email: mockFaqData.contacts.email } } });

    expect(screen.queryByTestId('Faq-phoneLink')).not.toBeInTheDocument();
    expect(screen.getByTestId('Faq-emailLink')).toBeInTheDocument();
  });
});
