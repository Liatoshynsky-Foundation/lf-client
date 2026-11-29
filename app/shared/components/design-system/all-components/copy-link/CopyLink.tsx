'use client';

import { Box, Link, SxProps, Theme, Typography } from '@mui/material';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

import { Svg } from '~/components/colored-svg/ColoredSvg';
import TooltipCustom from '~/ds-components/tooltip/Tooltip';
import useBreakpoints from '~/hooks/use-breakpoints/useBreakpoints';

import { getCopyLinkStyles, getIconStroke, getMobileDisabledStyles, styles } from './CopyLink.styles';
import { iconSizes } from '~/constants/design';
import { sxToArray } from '~/utils/sxToArray';

import CopyIcon from '~/public/icons/content-copy.svg';
export type CopyIconSize = keyof typeof iconSizes;

interface CopyLinkProps {
  hrefType?: 'phone' | 'email';
  value: string | number;
  size?: CopyIconSize;
  type?: 'primary' | 'secondary';
  disabled?: boolean;
  hint?: string;
  delay?: number;
  sx?: SxProps<Theme>;
  iconSx?: SxProps<Theme>;
  forceShowCopyIcon?: boolean;
  children?: React.ReactNode;
}

const PLAIN_ELEMENTS = { wrapper: 'button', role: undefined, text: 'span' } as const;
const RICH_ELEMENTS = { wrapper: 'div', role: 'button', text: 'div' } as const;

function CopyLink({
  value,
  forceShowCopyIcon = false,
  size = 'medium',
  type = 'primary',
  hint,
  delay = 3000,
  hrefType,
  disabled = false,
  sx,
  iconSx,
  children
}: Readonly<CopyLinkProps>) {
  const { isMobile } = useBreakpoints();
  const content = children ?? value;
  const elements = children ? RICH_ELEMENTS : PLAIN_ELEMENTS;
  const [isCopied, setIsCopied] = useState(false);

  const t = useTranslations('common');
  const finalHint = hint || t('copied');

  const handleCopy = async () => {
    if ((isMobile && !forceShowCopyIcon) || disabled) return;

    try {
      await navigator.clipboard.writeText(String(value));
      setIsCopied(true);
    } catch (error) {
      setIsCopied(false);
      // eslint-disable-next-line no-console
      console.error('[UI:CopyLink] Failed to copy value to clipboard:', error);
    }
  };

  useEffect(() => {
    if (!isCopied) return;

    const timer = setTimeout(() => {
      setIsCopied(false);
    }, delay);

    return () => clearTimeout(timer);
  }, [isCopied, delay]);

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleCopy();
    }
  };

  const variant = size === 'small' || size === 'medium' ? 'customSemiBold16' : 'customSemiBold20';
  const copyIconSize = iconSizes[size];
  const copyLinkStyles = getCopyLinkStyles(type);

  if (isMobile && !forceShowCopyIcon) {
    let href = '';
    if (hrefType === 'phone') {
      href = `tel:${value}`;
    } else if (hrefType === 'email') {
      href = `mailto:${value}`;
    }

    if (!href) {
      return (
        <Typography
          variant={variant}
          data-testid="CopyLink--mobile"
          sx={[copyLinkStyles, ...sxToArray(sx), ...(disabled ? [getMobileDisabledStyles()] : [])]}
        >
          {content}
        </Typography>
      );
    }

    return (
      <Link
        variant={variant}
        href={href}
        data-testid="CopyLink--mobile"
        sx={[copyLinkStyles, ...sxToArray(sx), ...(disabled ? [getMobileDisabledStyles()] : [])]}
      >
        {content}
      </Link>
    );
  }

  return (
    <Box
      component={elements.wrapper}
      role={elements.role}
      onClick={handleCopy}
      onKeyDown={handleKeyDown}
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled}
      data-testid="CopyLink"
      sx={[styles.wrapper, copyLinkStyles, ...sxToArray(sx)]}
    >
      <Typography component={elements.text} variant={variant} data-testid="CopyLink-text" sx={sxToArray(sx)}>
        {content}
      </Typography>
      <TooltipCustom title={finalHint} isOpen={isCopied} showArrow>
        <Box sx={[styles.iconWrapper, ...sxToArray(iconSx)]} data-testid="CopyLink-iconWrapper">
          <Svg
            width={`${copyIconSize}px`}
            height={`${copyIconSize}px`}
            Component={CopyIcon}
            alt="Copy"
            stroke={getIconStroke(type, disabled)}
            data-testid="CopyLink-icon"
          />
        </Box>
      </TooltipCustom>
    </Box>
  );
}

export default CopyLink;
