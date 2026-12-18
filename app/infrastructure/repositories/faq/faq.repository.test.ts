import newFaqRepository, { FAQ_SLUG } from './faq.repository';

import Faq from '~/infrastructure/models/faq/faq.model';

jest.mock('~/infrastructure/db/connect', () => ({
  __esModule: true,
  default: jest.fn().mockResolvedValue(undefined)
}));

jest.mock('~/infrastructure/models/faq/faq.model', () => ({
  __esModule: true,
  default: {
    findOne: jest.fn()
  }
}));

const mockMongooseQuery = (result: unknown) => ({
  select: jest.fn().mockReturnThis(),
  lean: jest.fn().mockResolvedValue(result)
});

describe('faqRepository', () => {
  const faqRepository = newFaqRepository();

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('returns null when no FAQ record exists', async () => {
    const query = mockMongooseQuery(null);
    (Faq.findOne as jest.Mock).mockReturnValue(query);

    await expect(faqRepository.getFaq()).resolves.toBeNull();
    expect(Faq.findOne).toHaveBeenCalledWith({ slug: FAQ_SLUG });
    expect(query.select).toHaveBeenCalledWith('items');
  });

  it('returns selected FAQ items without transforming them', async () => {
    const faq = { items: [{ question: { uk: 'Перше', en: 'First' } }, { question: { uk: 'Друге', en: 'Second' } }] };
    const query = mockMongooseQuery(faq);
    (Faq.findOne as jest.Mock).mockReturnValue(query);

    await expect(faqRepository.getFaq()).resolves.toEqual(faq);

    expect(Faq.findOne).toHaveBeenCalledWith({ slug: FAQ_SLUG });
    expect(query.select).toHaveBeenCalledWith('items');
  });
});
