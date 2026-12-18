import { asFunction, AwilixContainer } from 'awilix';

import { createArtistryService } from '~/services/artistry/artistry.service';
import { createAudioPlayerService } from '~/services/audio-player/audioPlayerService';
import { createEventService } from '~/services/events/eventService';
import { createFaqService } from '~/services/faq/faqService';
import { createFooterService } from '~/services/footer/footerService';
import { createFundsService } from '~/services/funds/fundsService';
import { createHeaderService } from '~/services/header/headerService';
import { createMediaMentionService } from '~/services/media-mentions/mediaMentionService';
import { createNewsService } from '~/services/news/newsService';
import { createDraftPagesDataService, createPagesDataService } from '~/services/pages-data/pagesDataService';
import { createPaymentDetailsService } from '~/services/payment-details/paymentDetailsService';
import { createResearchWorksService } from '~/services/research-works/researchWorks';

export type ComposedServicesModule = {
  headerService: ReturnType<typeof createHeaderService>;
  footerService: ReturnType<typeof createFooterService>;
  faqService: ReturnType<typeof createFaqService>;
  artistryService: ReturnType<typeof createArtistryService>;
  researchService: ReturnType<typeof createResearchWorksService>;
  pagesDataService: ReturnType<typeof createPagesDataService>;
  draftPagesDataService: ReturnType<typeof createDraftPagesDataService>;
  fundsService: ReturnType<typeof createFundsService>;
  newsService: ReturnType<typeof createNewsService>;
  mediaMentionService: ReturnType<typeof createMediaMentionService>;
  eventService: ReturnType<typeof createEventService>;
  audioPlayerService: ReturnType<typeof createAudioPlayerService>;
  paymentDetailsService: ReturnType<typeof createPaymentDetailsService>;
};

export const registerComposedServicesFor = (container: AwilixContainer) => {
  container.register({
    headerService: asFunction(createHeaderService).scoped(),

    footerService: asFunction(createFooterService).scoped(),

    faqService: asFunction(createFaqService).scoped(),

    artistryService: asFunction(createArtistryService).scoped(),

    researchService: asFunction(createResearchWorksService).scoped(),

    pagesDataService: asFunction(createPagesDataService).scoped(),

    draftPagesDataService: asFunction(createDraftPagesDataService).scoped(),

    fundsService: asFunction(createFundsService).scoped(),

    newsService: asFunction(createNewsService).scoped(),

    mediaMentionService: asFunction(createMediaMentionService).scoped(),

    eventService: asFunction(createEventService).scoped(),

    audioPlayerService: asFunction(createAudioPlayerService).scoped(),

    paymentDetailsService: asFunction(createPaymentDetailsService).scoped()
  });
};
