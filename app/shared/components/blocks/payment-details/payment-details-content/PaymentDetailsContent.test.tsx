import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import type { JSONContent } from '@tiptap/react';
import React from 'react';

import PaymentDetailsContent, { toPlainText } from './PaymentDetailsContent';
import { styles } from './PaymentDetailsContent.styles';

jest.mock('~/ds-components/copy-link/CopyLink', () => ({
  __esModule: true,
  default: ({ value, children }: { value: string; children?: React.ReactNode }) => (
    <div role="button" data-testid="copy-link" data-copy-value={value}>
      {children ?? value}
    </div>
  )
}));

const paragraph = (content: JSONContent[]) => ({ type: 'paragraph', content });
const text = (value: string, marks: { type: string; attrs?: Record<string, unknown> }[] = []) => ({
  type: 'text',
  text: value,
  marks
});

describe('PaymentDetailsContent', () => {
  it('uses the design width for table labels on tablet and desktop', () => {
    expect(styles.label.width).toEqual({ xs: '100%', sm: '204px' });
  });

  it('renders paragraphs with bold, italic and underline formatting', () => {
    render(
      <PaymentDetailsContent
        content={{
          type: 'doc',
          content: [
            paragraph([
              text('Bold', [{ type: 'bold' }]),
              text(' Italic', [{ type: 'italic' }]),
              text(' Underline', [{ type: 'underline' }])
            ])
          ]
        }}
      />
    );

    expect(screen.getByText('Bold').tagName).toBe('STRONG');
    expect(screen.getByText('Italic').tagName).toBe('EM');
    expect(screen.getByText('Underline').tagName).toBe('U');
  });

  it('renders a two-column table with label and value cells', () => {
    render(
      <PaymentDetailsContent
        content={{
          type: 'doc',
          content: [
            {
              type: 'table',
              content: [
                {
                  type: 'tableRow',
                  content: [
                    { type: 'tableHeader', content: [paragraph([text('IBAN')])] },
                    { type: 'tableCell', content: [paragraph([text('UA213223130000026007233566001')])] }
                  ]
                }
              ]
            }
          ]
        }}
      />
    );

    expect(screen.getByRole('rowheader', { name: 'IBAN' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'UA213223130000026007233566001' })).toBeInTheDocument();
  });

  it('adds a copy button with the plain value to every filled value cell', () => {
    render(
      <PaymentDetailsContent
        content={{
          type: 'doc',
          content: [
            {
              type: 'table',
              content: [
                {
                  type: 'tableRow',
                  content: [
                    { type: 'tableHeader', content: [paragraph([text('IBAN')])] },
                    { type: 'tableCell', content: [paragraph([text('  UA2132 ', [{ type: 'bold' }])])] }
                  ]
                },
                {
                  type: 'tableRow',
                  content: [
                    { type: 'tableHeader', content: [paragraph([text('Note')])] },
                    { type: 'tableCell', content: [paragraph([])] }
                  ]
                }
              ]
            }
          ]
        }}
      />
    );

    const copyButtons = screen.getAllByTestId('copy-link');

    expect(copyButtons).toHaveLength(1);
    expect(copyButtons[0]).toHaveAttribute('data-copy-value', 'UA2132');
  });

  it('keeps value formatting and separates paragraphs in the copy value', () => {
    render(
      <PaymentDetailsContent
        content={{
          type: 'doc',
          content: [
            {
              type: 'table',
              content: [
                {
                  type: 'tableRow',
                  content: [
                    { type: 'tableHeader', content: [paragraph([text('Recipient')])] },
                    {
                      type: 'tableCell',
                      content: [
                        paragraph([text('Account name', [{ type: 'bold' }])]),
                        paragraph([text('Account number', [{ type: 'italic' }])])
                      ]
                    }
                  ]
                }
              ]
            }
          ]
        }}
      />
    );

    expect(screen.getByText('Account name').tagName).toBe('STRONG');
    expect(screen.getByText('Account number').tagName).toBe('EM');
    expect(screen.getByTestId('copy-link')).toHaveAttribute('data-copy-value', 'Account name\nAccount number');
  });

  it('renders safe links and drops unsafe ones', () => {
    render(
      <PaymentDetailsContent
        content={{
          type: 'doc',
          content: [
            paragraph([
              text('Safe', [{ type: 'link', attrs: { href: 'https://example.com' } }]),
              text(' Unsafe', [{ type: 'link', attrs: { href: 'javascript:alert(1)' } }])
            ])
          ]
        }}
      />
    );

    expect(screen.getByRole('link', { name: 'Safe' })).toHaveAttribute('href', 'https://example.com');
    expect(screen.queryByRole('link', { name: 'Unsafe' })).not.toBeInTheDocument();
    expect(screen.getByText('Unsafe', { exact: false })).toBeInTheDocument();
  });

  it('renders the content of unknown nodes without crashing', () => {
    render(
      <PaymentDetailsContent content={{ type: 'doc', content: [{ type: 'unknown', content: [text('Fallback')] }] }} />
    );

    expect(screen.getByText('Fallback')).toBeInTheDocument();
  });
});

describe('toPlainText', () => {
  it('joins inline text inside a paragraph and separates block nodes with new lines', () => {
    expect(
      toPlainText({
        type: 'tableCell',
        content: [
          paragraph([text('UA21 '), text('3223', [{ type: 'bold' }])]),
          paragraph([]),
          paragraph([text('  PBANUA2X  ')])
        ]
      })
    ).toBe('UA21 3223\nPBANUA2X');
  });

  it('turns hard breaks into new lines', () => {
    expect(toPlainText(paragraph([text('Line 1'), { type: 'hardBreak' }, text('Line 2')]))).toBe('Line 1\nLine 2');
  });
});
