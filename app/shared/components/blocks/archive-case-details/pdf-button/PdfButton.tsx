import { Button } from '@mui/material';

export type PdfButtonProps = {
  href: string;
  label: string;
  dataTestId?: string;
  ariaLabel?: string;
};

const PdfButton = ({ href, label, dataTestId, ariaLabel }: Readonly<PdfButtonProps>) => {
  return (
    <Button
      variant="contained"
      color="primary"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ariaLabel}
      data-testid={dataTestId}
    >
      {label}
    </Button>
  );
};

export default PdfButton;
