import type {
  PaymentDetailsPdfFileDTO,
  PaymentDetailsTabDTO,
  PublicPaymentDetailsDTO
} from '~/domain/dto/paymentDetails.dto';
import type { PaymentDetailsRepository } from '~/infrastructure/repositories/payment-details/paymentDetails.repo';
import { parseArraySafely } from '~/lib/utils/parseArraySafely';
import { extractTextFromTipTap } from '~/lib/utils/tiptapHelpers';
import logger from '~/middleware/logger/logger';
import { paymentDetailsPdfFileSchema, paymentDetailsTabSchema } from '~/validators/paymentDetails.schema';

interface PaymentDetailsServiceDeps {
  paymentDetailsRepository: PaymentDetailsRepository;
}

const isPublicTab = (tab: PaymentDetailsTabDTO): boolean =>
  tab.name.length > 0 && extractTextFromTipTap(tab.content).trim().length > 0;

const EMPTY_PAYMENT_DETAILS: PublicPaymentDetailsDTO = { tabs: [], pdfFile: null };

const toPublicTabs = (tabs: unknown[]): PaymentDetailsTabDTO[] => {
  const { validItems, invalidCount } = parseArraySafely(tabs, paymentDetailsTabSchema);

  if (invalidCount > 0) {
    logger.warn(
      `[SERVICE:PaymentDetails:getPublicPaymentDetails] Skipped ${invalidCount} invalid payment details tabs`
    );
  }

  return validItems.filter(isPublicTab).sort((first, second) => first.order - second.order);
};

const toPublicPdfFile = (pdfFile: unknown): PaymentDetailsPdfFileDTO | null => {
  const result = paymentDetailsPdfFileSchema.safeParse(pdfFile);

  return result.success ? result.data : null;
};

export const createPaymentDetailsService = ({ paymentDetailsRepository }: PaymentDetailsServiceDeps) => {
  const getPublicPaymentDetails = async (): Promise<PublicPaymentDetailsDTO> => {
    try {
      const paymentDetails = await paymentDetailsRepository.getPaymentDetails();

      if (!paymentDetails) return EMPTY_PAYMENT_DETAILS;

      return {
        tabs: toPublicTabs(paymentDetails.tabs ?? []),
        pdfFile: toPublicPdfFile(paymentDetails.pdfFile)
      };
    } catch (error) {
      logger.error('[SERVICE:PaymentDetails:getPublicPaymentDetails] Failed to fetch payment details', error);

      return EMPTY_PAYMENT_DETAILS;
    }
  };

  return {
    getPublicPaymentDetails,
    async getPublicTabs(): Promise<PaymentDetailsTabDTO[]> {
      return (await getPublicPaymentDetails()).tabs;
    }
  };
};

export type PaymentDetailsService = ReturnType<typeof createPaymentDetailsService>;
