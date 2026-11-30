import '@testing-library/jest-dom';
import { act, fireEvent, render, screen } from '@testing-library/react';
import React from 'react';

import PaymentDetailsContent from './PaymentDetailsContent';

import ukMessages from '~/i18n/messages/uk.json';

jest.mock('next-intl', () => ({
  useTranslations: (namespace: keyof typeof ukMessages) => (key: string) =>
    (ukMessages[namespace] as Record<string, string>)[key]
}));

jest.mock('~/components/colored-svg/ColoredSvg', () => ({
  Svg: () => <svg data-testid="copy-icon" />
}));

jest.mock('~/hooks/use-breakpoints/useBreakpoints', () => ({
  __esModule: true,
  default: () => ({ isMobile: false })
}));

const COPIED_TEXT = ukMessages.common.copied;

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
              content: [{ type: 'paragraph', content: [{ type: 'text', text: '  UA213223130000026007233566001 ' }] }]
            }
          ]
        }
      ]
    }
  ]
};

describe('PaymentDetailsContent copying (real CopyLink)', () => {
  const writeText = jest.fn().mockResolvedValue(undefined);

  beforeAll(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
  });

  beforeEach(() => {
    jest.useFakeTimers();
    writeText.mockClear();
  });

  afterEach(() => {
    act(() => {
      jest.runOnlyPendingTimers();
    });
    jest.useRealTimers();
  });

  const getCopyButton = () => screen.getByRole('button', { name: /UA213223130000026007233566001/ });

  it('copies the trimmed value to the clipboard on click', async () => {
    render(<PaymentDetailsContent content={content} />);

    await act(async () => {
      fireEvent.click(getCopyButton());
    });

    expect(writeText).toHaveBeenCalledWith('UA213223130000026007233566001');
  });

  it.each(['Enter', ' '])('copies the value with the "%s" key', async (key) => {
    render(<PaymentDetailsContent content={content} />);

    await act(async () => {
      fireEvent.keyDown(getCopyButton(), { key });
    });

    expect(writeText).toHaveBeenCalledWith('UA213223130000026007233566001');
  });

  it('shows the localized confirmation and hides it after two seconds', async () => {
    render(<PaymentDetailsContent content={content} />);

    await act(async () => {
      fireEvent.click(getCopyButton());
    });

    expect(screen.getByRole('tooltip')).toHaveTextContent(COPIED_TEXT);

    act(() => {
      jest.advanceTimersByTime(1999);
    });
    expect(screen.getByRole('tooltip')).toHaveTextContent(COPIED_TEXT);

    act(() => {
      jest.advanceTimersByTime(1);
    });
    act(() => {
      jest.advanceTimersByTime(500);
    });
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('keeps the label as plain selectable text', () => {
    render(<PaymentDetailsContent content={content} />);

    expect(screen.getByRole('rowheader', { name: 'IBAN' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'IBAN' })).not.toBeInTheDocument();
  });
});
