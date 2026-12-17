import { createFaqService } from './faqService';

import type { FaqRepository } from '~/infrastructure/repositories/faq/faq.repo';

describe('faqService', () => {
  it('maps stored item IDs to strings and preserves order', async () => {
    const firstId = 'first-id';
    const secondId = 'second-id';
    const faqRepository: FaqRepository = {
      getFaq: jest.fn().mockResolvedValue({
        items: [
          {
            _id: { toString: () => firstId },
            question: { uk: 'Перше', en: 'First' },
            answer: { uk: { type: 'doc', content: [] }, en: { type: 'doc', content: [] } }
          },
          {
            _id: { toString: () => secondId },
            question: { uk: 'Друге', en: 'Second' },
            answer: { uk: { type: 'doc', content: [] }, en: { type: 'doc', content: [] } }
          }
        ]
      })
    };
    const faqService = createFaqService({ faqRepository });

    await expect(faqService.getFaqItems()).resolves.toEqual([
      {
        id: firstId.toString(),
        question: { uk: 'Перше', en: 'First' },
        answer: { uk: { type: 'doc', content: [] }, en: { type: 'doc', content: [] } }
      },
      {
        id: secondId.toString(),
        question: { uk: 'Друге', en: 'Second' },
        answer: { uk: { type: 'doc', content: [] }, en: { type: 'doc', content: [] } }
      }
    ]);
  });

  it('returns no items when no FAQ record exists', async () => {
    const faqRepository: FaqRepository = {
      getFaq: jest.fn().mockResolvedValue(null)
    };
    const faqService = createFaqService({ faqRepository });

    await expect(faqService.getFaqItems()).resolves.toEqual([]);
  });
});
