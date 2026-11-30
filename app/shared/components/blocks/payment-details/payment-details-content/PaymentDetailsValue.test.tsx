import '@testing-library/jest-dom';
import { act, fireEvent, render, screen } from '@testing-library/react';
import React from 'react';

import PaymentDetailsContent from './PaymentDetailsContent';
import { TOUCH_DEVICE_QUERY } from './PaymentDetailsValue';

jest.mock('~/components/colored-svg/ColoredSvg', () => ({
  Svg: () => <svg data-testid="copy-icon" />
}));

jest.mock('~/hooks/use-breakpoints/useBreakpoints', () => ({
  __esModule: true,
  default: () => ({ isMobile: false })
}));

const LONG_IBAN = 'UA213223130000026007233566001UA213223130000026007233566001';

const content = {
  type: 'doc',
  content: [
    {
      type: 'table',
      content: [
        {
          type: 'tableRow',
          content: [
            { type: 'tableHeader', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'IBAN' }] }] },
            {
              type: 'tableCell',
              content: [{ type: 'paragraph', content: [{ type: 'text', text: LONG_IBAN, marks: [{ type: 'bold' }] }] }]
            }
          ]
        }
      ]
    }
  ]
};

const mockMatchMedia = (isTouchDevice: boolean) => {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: jest.fn().mockImplementation((query: string) => ({
      matches: query === TOUCH_DEVICE_QUERY ? isTouchDevice : false,
      media: query,
      onchange: null,
      addListener: jest.fn(),
      removeListener: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn()
    }))
  });
};

describe('PaymentDetailsValue', () => {
  const writeText = jest.fn().mockResolvedValue(undefined);

  beforeAll(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
  });

  beforeEach(() => writeText.mockClear());

  describe('on touch devices', () => {
    beforeEach(() => mockMatchMedia(true));

    it('does not copy the value or show a confirmation on tap', async () => {
      render(<PaymentDetailsContent content={content} />);

      await act(async () => {
        fireEvent.click(screen.getByText(LONG_IBAN));
      });

      expect(writeText).not.toHaveBeenCalled();
      expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    });

    it('renders the value as plain selectable text without a copy button', () => {
      render(<PaymentDetailsContent content={content} />);

      const value = screen.getByTestId('PaymentDetails-selectableValue');

      expect(value).toHaveTextContent(LONG_IBAN);
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
      expect(screen.queryByTestId('copy-icon')).not.toBeInTheDocument();
    });

    it('keeps the long value in one text node, so a wrapped value is copied without line breaks', () => {
      render(<PaymentDetailsContent content={content} />);

      const valueText = screen.getByText(LONG_IBAN);

      expect(valueText.tagName).toBe('STRONG');
      expect(valueText.textContent).not.toMatch(/\n/);
    });
  });

  describe('on devices with a mouse', () => {
    beforeEach(() => mockMatchMedia(false));

    it('copies the value on click', async () => {
      render(<PaymentDetailsContent content={content} />);

      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: new RegExp(LONG_IBAN) }));
      });

      expect(writeText).toHaveBeenCalledWith(LONG_IBAN);
    });
  });
});
