import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';

import PaymentDetails from './PaymentDetails';

import type { PaymentDetailsTabDTO } from '~/domain/dto/paymentDetails.dto';
import enMessages from '~/i18n/messages/en.json';
import ukMessages from '~/i18n/messages/uk.json';
import { usePaymentDetails } from '~/shared/hooks/use-payment-details/usePaymentDetails';

jest.mock('~/shared/hooks/use-payment-details/usePaymentDetails', () => ({
  usePaymentDetails: jest.fn()
}));

jest.mock('../../design-system/all-components/button-group/ButtonGroup', () => ({
  __esModule: true,
  default: ({ buttons, activeButton }: { buttons: React.ReactNode[]; activeButton?: number }) => (
    <div data-testid="mock-button-group" data-active-button={activeButton}>
      {buttons}
    </div>
  )
}));

const textDoc = (text: string) => ({
  type: 'doc',
  content: [{ type: 'paragraph', content: [{ type: 'text', text }] }]
});

const tabs: PaymentDetailsTabDTO[] = [
  { id: 'tab-uah', name: 'UAH', content: textDoc('UAH requisites'), order: 0 },
  { id: 'tab-usd', name: 'USD', content: textDoc('USD requisites'), order: 1 }
];

const PDF_URL = 'https://storage.example.com/payment-details.pdf';

const mockTabs = (value: PaymentDetailsTabDTO[], pdfFile: { url: string } | null = null) =>
  (usePaymentDetails as jest.Mock).mockReturnValue({ tabs: value, pdfFile, isLoading: false, isError: false });

describe('PaymentDetails', () => {
  beforeEach(() => mockTabs(tabs));

  it('renders a tab button for every loaded tab in the given order', () => {
    render(<PaymentDetails />);

    expect(screen.getAllByRole('button').map((button) => button.textContent)).toEqual(['UAH', 'USD']);
  });

  it('selects the first tab by default', () => {
    render(<PaymentDetails />);

    expect(screen.getByRole('button', { name: 'UAH' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('UAH requisites')).toBeInTheDocument();
    expect(screen.queryByText('USD requisites')).not.toBeInTheDocument();
  });

  it('switches the content when another tab is selected', () => {
    render(<PaymentDetails />);

    fireEvent.click(screen.getByRole('button', { name: 'USD' }));

    expect(screen.getByRole('button', { name: 'USD' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('USD requisites')).toBeInTheDocument();
    expect(screen.queryByText('UAH requisites')).not.toBeInTheDocument();
  });

  it('renders nothing while there are no tabs', () => {
    mockTabs([]);

    const { container } = render(<PaymentDetails />);

    expect(container).toBeEmptyDOMElement();
  });

  it('keeps the selected tab when the tabs are reordered', () => {
    const { rerender } = render(<PaymentDetails />);
    fireEvent.click(screen.getByRole('button', { name: 'USD' }));

    mockTabs([tabs[1], tabs[0]]);
    rerender(<PaymentDetails />);

    expect(screen.getByRole('button', { name: 'USD' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('mock-button-group')).toHaveAttribute('data-active-button', '0');
    expect(screen.getByText('USD requisites')).toBeInTheDocument();
  });

  it('falls back to the first tab and highlights it when the selected tab is removed', () => {
    const { rerender } = render(<PaymentDetails />);
    fireEvent.click(screen.getByRole('button', { name: 'USD' }));

    mockTabs([tabs[0]]);
    rerender(<PaymentDetails />);

    expect(screen.getByRole('button', { name: 'UAH' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('mock-button-group')).toHaveAttribute('data-active-button', '0');
    expect(screen.getByText('UAH requisites')).toBeInTheDocument();
  });

  it('shows the pdf button below the active tab content when a pdf is attached', () => {
    mockTabs(tabs, { url: PDF_URL });

    render(<PaymentDetails />);

    const pdfButton = screen.getByTestId('PaymentDetails-pdfButton');

    expect(pdfButton).toHaveAttribute('href', PDF_URL);
    expect(pdfButton).toHaveAttribute('target', '_blank');
    expect(pdfButton).toHaveAttribute('rel', 'noopener noreferrer');
    expect(pdfButton).toHaveTextContent('downloadPdf');
    expect(pdfButton).toHaveAttribute('aria-label', 'downloadPdfAriaLabel');
    expect(screen.getByTestId('PaymentDetails-content').compareDocumentPosition(pdfButton)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING
    );
  });

  it('keeps the same pdf button when switching tabs', () => {
    mockTabs(tabs, { url: PDF_URL });

    render(<PaymentDetails />);
    fireEvent.click(screen.getByRole('button', { name: 'USD' }));

    expect(screen.getByTestId('PaymentDetails-pdfButton')).toHaveAttribute('href', PDF_URL);
  });

  it('hides the pdf button when no pdf is attached', () => {
    mockTabs(tabs, null);

    render(<PaymentDetails />);

    expect(screen.queryByTestId('PaymentDetails-pdfButton')).not.toBeInTheDocument();
  });
});

describe('PaymentDetails pdf button translations', () => {
  it.each([
    ['uk', ukMessages, 'Завантажити реквізити (PDF)'],
    ['en', enMessages, 'Download payment details (PDF)']
  ])('has a localized label and a new tab hint in %s', (_, messages, label) => {
    const { downloadPdf, downloadPdfAriaLabel } = messages.supportUs.payment;

    expect(downloadPdf).toBe(label);
    expect(downloadPdfAriaLabel.startsWith(label)).toBe(true);
    expect(downloadPdfAriaLabel.length).toBeGreaterThan(label.length);
  });
});
