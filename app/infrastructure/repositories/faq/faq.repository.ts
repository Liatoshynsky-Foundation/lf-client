import dbConnect from '~/infrastructure/db/connect';
import type { IFaqDocument } from '~/infrastructure/models/faq/faq.model';
import FaqModel from '~/infrastructure/models/faq/faq.model';
import type { FaqRepository } from '~/infrastructure/repositories/faq/faq.repo';

export const FAQ_SLUG = 'faq';

const faqRepository: FaqRepository = {
  async getFaq(): Promise<Pick<IFaqDocument, 'items'> | null> {
    await dbConnect();

    return await FaqModel.findOne({ slug: FAQ_SLUG }).select('items').lean<Pick<IFaqDocument, 'items'>>();
  }
};

function newFaqRepository(): typeof faqRepository {
  return faqRepository;
}

export default newFaqRepository;
