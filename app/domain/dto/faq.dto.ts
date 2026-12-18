import type { LocalizedRichText, LocalizedString } from '~/types/types/common.types';

export type FaqItemDTO = {
  id: string;
  question: LocalizedString;
  answer: LocalizedRichText;
};

export type FaqDTO = {
  _id: string;
  slug: string;
  items: FaqItemDTO[];
  createdAt: Date | string;
  updatedAt: Date | string;
};
