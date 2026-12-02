import type { JSONContent } from '@tiptap/react';

export interface PaymentDetailsTabDTO {
  id: string;
  name: string;
  content: JSONContent;
  order: number;
}

export interface PaymentDetailsPdfFileDTO {
  url: string;
}

export interface PublicPaymentDetailsDTO {
  tabs: PaymentDetailsTabDTO[];
  pdfFile: PaymentDetailsPdfFileDTO | null;
}

export interface RawPaymentDetailsDTO {
  tabs?: unknown[];
  pdfFile?: unknown;
}
