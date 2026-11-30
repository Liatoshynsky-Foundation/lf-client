export const faqItemKeys = ['refund', 'usage', 'waysToDonate', 'cardSafety'] as const;
export type FaqItemKey = (typeof faqItemKeys)[number];
