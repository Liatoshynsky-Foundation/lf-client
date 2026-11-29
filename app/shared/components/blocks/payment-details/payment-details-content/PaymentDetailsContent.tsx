import { Box, Typography } from '@mui/material';
import type { JSONContent } from '@tiptap/react';
import React from 'react';

import CopyLink from '~/ds-components/copy-link/CopyLink';

import { styles } from './PaymentDetailsContent.styles';

type PaymentDetailsContentProps = Readonly<{
  content: JSONContent;
}>;

const SAFE_LINK_PATTERN = /^(https?:|mailto:|tel:)/i;

const INLINE_PARENT_TYPES = new Set(['paragraph', 'heading']);

export const toPlainText = (node: JSONContent): string => {
  if (node.type === 'text') return node.text ?? '';
  if (node.type === 'hardBreak') return '\n';

  const parts = (node.content ?? []).map(toPlainText);

  if (INLINE_PARENT_TYPES.has(node.type ?? '')) return parts.join('');

  return parts
    .map((part) => part.trim())
    .filter(Boolean)
    .join('\n');
};

const renderMarks = (text: string, marks: JSONContent['marks'] = []): React.ReactNode =>
  marks.reduce<React.ReactNode>((children, mark) => {
    switch (mark.type) {
      case 'bold':
        return <strong>{children}</strong>;
      case 'italic':
        return <em>{children}</em>;
      case 'underline':
        return <u>{children}</u>;
      case 'link': {
        const href = typeof mark.attrs?.href === 'string' ? mark.attrs.href : '';

        return SAFE_LINK_PATTERN.test(href) ? (
          <a href={href} target="_blank" rel="noopener noreferrer">
            {children}
          </a>
        ) : (
          children
        );
      }
      default:
        return children;
    }
  }, text);

const renderChildren = (node: JSONContent, path: string): React.ReactNode =>
  node.content?.map((child, position) => {
    const childPath = `${path}.${position}`;

    return <React.Fragment key={childPath}>{renderNode(child, childPath)}</React.Fragment>;
  });

const renderNode = (node: JSONContent, path: string): React.ReactNode => {
  switch (node.type) {
    case 'doc':
      return renderChildren(node, path);
    case 'text':
      return renderMarks(node.text ?? '', node.marks);
    case 'hardBreak':
      return <br />;
    case 'paragraph':
      return (
        <Typography component="p" variant="customSemiBold20" sx={styles.paragraph}>
          {renderChildren(node, path)}
        </Typography>
      );
    case 'table':
      return (
        <Box component="table" sx={styles.table}>
          <tbody>{renderChildren(node, path)}</tbody>
        </Box>
      );
    case 'tableRow':
      return (
        <Box component="tr" sx={styles.row}>
          {renderChildren(node, path)}
        </Box>
      );
    case 'tableHeader':
      return (
        <Box component="th" scope="row" sx={styles.label}>
          {renderChildren(node, path)}
        </Box>
      );
    case 'tableCell': {
      const copyValue = toPlainText(node).trim();

      return (
        <Box component="td" sx={styles.value}>
          {copyValue ? (
            <CopyLink
              value={copyValue}
              size="large"
              delay={2000}
              forceShowCopyIcon
              sx={styles.copyLink}
              iconSx={styles.copyIcon}
            >
              {renderChildren(node, path)}
            </CopyLink>
          ) : null}
        </Box>
      );
    }
    default:
      return renderChildren(node, path);
  }
};

function PaymentDetailsContent({ content }: PaymentDetailsContentProps) {
  return (
    <Box sx={styles.content} data-testid="PaymentDetailsContent">
      {renderNode(content, 'doc')}
    </Box>
  );
}

export default PaymentDetailsContent;
