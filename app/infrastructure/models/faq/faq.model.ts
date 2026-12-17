import mongoose, { Document, Model, Schema } from 'mongoose';

import type { LocalizedRichText, LocalizedString } from '~/types/types/common.types';

export interface IFaqItemDocument {
  _id: { toString(): string };
  question: LocalizedString;
  answer: LocalizedRichText;
}

export interface IFaqDocument extends Document {
  slug: string;
  items: IFaqItemDocument[];
  createdAt: Date;
  updatedAt: Date;
}

const localizedQuestionSchema = new Schema(
  {
    uk: { type: String, default: '' },
    en: { type: String, default: '' }
  },
  { _id: false }
);

const localizedAnswerSchema = new Schema(
  {
    uk: { type: Schema.Types.Mixed, default: null },
    en: { type: Schema.Types.Mixed, default: null }
  },
  { _id: false }
);

const faqItemSchema = new Schema<IFaqItemDocument>({
  question: { type: localizedQuestionSchema, required: true },
  answer: { type: localizedAnswerSchema, required: true }
});

const faqSchema = new Schema<IFaqDocument>(
  {
    slug: { type: String, required: true, unique: true },
    items: { type: [faqItemSchema], default: [] }
  },
  {
    timestamps: true,
    collection: 'faq'
  }
);

const FaqModel: Model<IFaqDocument> = mongoose.models.Faq || mongoose.model<IFaqDocument>('Faq', faqSchema);

export default FaqModel;
