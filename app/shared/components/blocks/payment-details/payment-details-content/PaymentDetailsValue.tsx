import { Box, useMediaQuery } from '@mui/material';
import React from 'react';

import CopyLink from '~/ds-components/copy-link/CopyLink';

import { styles } from './PaymentDetailsContent.styles';

export const TOUCH_DEVICE_QUERY = '(hover: none)';

type PaymentDetailsValueProps = Readonly<{
  copyValue: string;
  children: React.ReactNode;
}>;

function PaymentDetailsValue({ copyValue, children }: PaymentDetailsValueProps) {
  const isTouchDevice = useMediaQuery(TOUCH_DEVICE_QUERY, { noSsr: true });

  if (isTouchDevice) {
    return (
      <Box sx={styles.selectableValue} data-testid="PaymentDetails-selectableValue">
        {children}
      </Box>
    );
  }

  return (
    <CopyLink
      value={copyValue}
      size="large"
      delay={2000}
      forceShowCopyIcon
      sx={styles.copyLink}
      iconSx={styles.copyIcon}
    >
      {children}
    </CopyLink>
  );
}

export default PaymentDetailsValue;
