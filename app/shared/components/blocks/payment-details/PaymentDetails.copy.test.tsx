import '@testing-library/jest-dom';
import { act, fireEvent, render, screen } from '@testing-library/react';
import React from 'react';

import PaymentDetails from './PaymentDetails';

import type { PaymentDetailsTabDTO } from '~/domain/dto/paymentDetails.dto';
import { usePaymentDetails } from '~/shared/hooks/use-payment-details/usePaymentDetails';

jest.mock('~/shared/hooks/use-payment-details/usePaymentDetails', () => ({
  usePaymentDetails: jest.fn()
}));

jest.mock('../../design-system/all-components/button-group/ButtonGroup', () => ({
  __esModule: true,
  default: ({ buttons }: { buttons: React.ReactNode[] }) => <div>{buttons}</div>
}));

jest.mock('~/components/colored-svg/ColoredSvg', () => ({
  Svg: () => <svg data-testid="copy-icon" />
}));

jest.mock('~/hooks/use-breakpoints/useBreakpoints', () => ({
  __esModule: true,
  default: () => ({ isMobile: false })
}));

const ibanDoc = (iban: string) => ({
  type: 'doc',
  content: [
    {
      type: 'table',
      content: [
        {
          type: 'tableRow',
          content: [
            { type: 'tableHeader', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'IBAN' }] }] },
            { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: iban }] }] }
          ]
        }
      ]
    }
  ]
});

const tabs: PaymentDetailsTabDTO[] = [
  { id: 'tab-uah', name: 'UAH', content: ibanDoc('UA111'), order: 0 },
  { id: 'tab-usd', name: 'USD', content: ibanDoc('UA222'), order: 1 }
];

describe('PaymentDetails copying across tabs', () => {
  beforeAll(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: jest.fn().mockResolvedValue(undefined) },
      configurable: true
    });
  });

  beforeEach(() => {
    jest.useFakeTimers();
    (usePaymentDetails as jest.Mock).mockReturnValue({ tabs, isLoading: false, isError: false });
  });

  afterEach(() => {
    act(() => {
      jest.runOnlyPendingTimers();
    });
    jest.useRealTimers();
  });

  it('resets the copy confirmation when switching to another tab', async () => {
    render(<PaymentDetails />);

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /UA111/ }));
    });
    expect(screen.getByRole('tooltip')).toBeInTheDocument();

    act(() => {
      fireEvent.click(screen.getByRole('button', { name: 'USD' }));
    });
    act(() => {
      jest.advanceTimersByTime(500);
    });

    expect(screen.getByRole('button', { name: /UA222/ })).toBeInTheDocument();
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });
});
