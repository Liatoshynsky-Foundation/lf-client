'use client';

import { Box, Typography } from '@mui/material';
import type { Locale } from 'next-intl';
import { useTranslations } from 'next-intl';
import React from 'react';

import SectionTitle from '~/components/section-title/SectionTitle';
import TipTapContent from '~/components/tip-tap-content/TipTapContent';
import { FaqAccordion } from '~/ds-components/faq-accordion/FaqAccordion';

import { ContactLink } from '../../contact-link/ContactLink';
import { styles } from './FAQ.styles';

import type { FaqItemDTO } from '~/domain/dto/faq.dto';
import { hasContactValue } from '~/lib/utils/contactValue';
import MailIcon from '~/public/icons/mail.svg';
import PhoneIcon from '~/public/icons/phone.svg';
import { commonSx } from '~/shared/styles/commonSx';
import { TipTapDocSchema } from '~/validators/pagesSchemas/tiptap.schema';

type FaqProps = {
  data: {
    contacts: {
      phone?: string | null;
      email?: string | null;
    };
  };
  items: FaqItemDTO[];
  lang: Locale;
};

const hasMeaningfulText = (node: unknown): boolean => {
  if (!node || typeof node !== 'object') {
    return false;
  }

  const contentNode = node as { text?: unknown; content?: unknown };
  if (typeof contentNode.text === 'string' && contentNode.text.trim()) {
    return true;
  }

  return Array.isArray(contentNode.content) && contentNode.content.some(hasMeaningfulText);
};

export const Faq = ({ data, items, lang }: Readonly<FaqProps>): React.JSX.Element | null => {
  const { contacts } = data;
  const hasPhone = hasContactValue(contacts.phone);
  const hasEmail = hasContactValue(contacts.email);
  const t = useTranslations('supportUs.faq');

  const visibleItems = items.flatMap((item) => {
    const question = item.question[lang];
    const parsedAnswer = TipTapDocSchema.safeParse(item.answer[lang]);

    return question?.trim() && parsedAnswer.success && hasMeaningfulText(parsedAnswer.data)
      ? [{ id: item.id, question, answer: parsedAnswer.data }]
      : [];
  });

  if (!hasPhone && !hasEmail && visibleItems.length === 0) {
    return null;
  }

  return (
    <Box sx={styles.gridContainer} data-testid="Faq">
      {visibleItems.length > 0 && (
        <SectionTitle
          sx={{
            gridTemplateColumns: commonSx.layout.standardGrid.gridTemplateColumns
          }}
          title={t('title')}
          mb={48}
          gridColumn={{ xs: '2/4 ', sm: '4 / -1', md: '6 / -1' }}
          dataTestId="Faq-titleContainer"
        />
      )}
      {(hasPhone || hasEmail) && (
        <Box sx={styles.contacts}>
          <Typography sx={styles.typography} data-testid="Faq-question">
            {t('subtitle.question')}
          </Typography>
          <Typography sx={styles.typography} data-testid="Faq-answer">
            {t('subtitle.answer')}
          </Typography>
          <Box sx={styles.contactsList}>
            {hasPhone && (
              <Box sx={styles.contactsItem}>
                <ContactLink
                  type="phone"
                  icon={PhoneIcon}
                  value={contacts.phone!}
                  alertMsg={t('phoneCopiedAlert')}
                  dataTestid="Faq-phoneLink"
                />
              </Box>
            )}
            {hasEmail && (
              <Box sx={styles.contactsItem}>
                <ContactLink type="email" icon={MailIcon} value={contacts.email!} dataTestid="Faq-emailLink" />
              </Box>
            )}
          </Box>
        </Box>
      )}
      {visibleItems.length > 0 && (
        <Box sx={styles.faq}>
          {visibleItems.map((item) => (
            <FaqAccordion
              key={item.id}
              title={item.question}
              content={<TipTapContent data={item.answer} locale={lang} />}
            />
          ))}
        </Box>
      )}
    </Box>
  );
};

export default Faq;
