import type { FaqItemDTO } from '~/domain/dto/faq.dto';
import type { FaqRepository } from '~/infrastructure/repositories/faq/faq.repo';

interface FaqServiceDeps {
  faqRepository: FaqRepository;
}

export const createFaqService = ({ faqRepository }: FaqServiceDeps) => ({
  async getFaqItems(): Promise<FaqItemDTO[]> {
    const faq = await faqRepository.getFaq();

    return (faq?.items ?? []).map(({ _id, question, answer }) => ({
      id: _id.toString(),
      question,
      answer
    }));
  }
});

export type FaqService = ReturnType<typeof createFaqService>;
