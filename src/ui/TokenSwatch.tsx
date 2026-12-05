import { cn } from './cn';

export type TokenSwatchKey =
  | 'bg-canvas'
  | 'bg-field'
  | 'bg-sunken'
  | 'bg-surface'
  | 'bg-raised'
  | 'text-primary'
  | 'text-secondary'
  | 'border-subtle'
  | 'border-default'
  | 'accent-solid'
  | 'danger-text';

export interface TokenSwatchProps {
  token: TokenSwatchKey;
  className?: string;
}

export function TokenSwatch({ token, className }: TokenSwatchProps) {
  return (
    <span
      aria-hidden="true"
      data-token={token}
      className={cn('mr-token-swatch', className)}
    />
  );
}
