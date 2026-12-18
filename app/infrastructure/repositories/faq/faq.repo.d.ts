import type { IFaqDocument } from '~/infrastructure/models/faq/faq.model';

export interface FaqRepository {
  getFaq(): Promise<Pick<IFaqDocument, 'items'> | null>;
}
