'use client';
import { Box, Button } from '@mui/material';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import ButtonGroup from '~/ds-components/button-group/ButtonGroup';

import PdfButton from '../archive-case-details/pdf-button/PdfButton';
import PaymentDetailsContent from './payment-details-content/PaymentDetailsContent';
import { styles } from './PaymentDetails.styles';

import { usePaymentDetails } from '~/shared/hooks/use-payment-details/usePaymentDetails';

function PaymentDetails() {
  const { tabs, pdfFile } = usePaymentDetails();
  const t = useTranslations('supportUs.payment');
  const [selectedTabId, setSelectedTabId] = useState<string | null>(null);

  if (tabs.length === 0) return null;

  const activeIndex = Math.max(
    tabs.findIndex((tab) => tab.id === selectedTabId),
    0
  );
  const activeTab = tabs[activeIndex];

  return (
    <Box data-testid="PaymentDetails">
      <Box sx={styles.tabsScroller}>
        <ButtonGroup
          sx={styles.buttonGroup}
          activeButton={activeIndex}
          buttons={tabs.map((tab, index) => (
            <Button
              sx={styles.currencyBtn}
              value={tab.id}
              key={tab.id}
              aria-pressed={index === activeIndex}
              onClick={() => setSelectedTabId(tab.id)}
            >
              {tab.name}
            </Button>
          ))}
          data-testid="PaymentDetails-currencySwitcher"
        />
      </Box>

      <Box sx={styles.paymentDetailsContainer} data-testid="PaymentDetails-content">
        <PaymentDetailsContent key={activeTab.id} content={activeTab.content} />
      </Box>
      {pdfFile && (
        <Box sx={styles.pdfButtonWrapper}>
          <PdfButton
            href={pdfFile.url}
            label={t('downloadPdf')}
            ariaLabel={t('downloadPdfAriaLabel')}
            dataTestId="PaymentDetails-pdfButton"
          />
        </Box>
      )}
    </Box>
  );
}

export default PaymentDetails;
